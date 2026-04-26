import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.model.js";

const JWT_SECRET = process.env.JWT_SECRET || "my_secret_key";
const MIN_PASSWORD_LENGTH = 8;
const MAX_ACTIVITY_ITEMS = 80;
const MAX_PROFILE_IMAGE_LENGTH = 1_500_000;
const DATA_IMAGE_REGEX = /^data:image\/(png|jpg|jpeg|webp|gif);base64,[A-Za-z0-9+/=\r\n]+$/i;

const normalizeWhitespace = (value = "") => String(value ?? "").trim().replace(/\s+/g, " ");

const sanitize = (value = "") => value.trim();

const makeUsername = (firstName, lastName) =>
  `${sanitize(firstName)}${sanitize(lastName)}`
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const formatUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  fullName: `${user.firstName} ${user.lastName}`.trim(),
  profileImage: user.profileImage || "",
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const sortActivity = (activity = []) =>
  [...activity].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

const isValidRemoteImageUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch (_error) {
    return false;
  }
};

const validateProfileImage = (value) => {
  if (typeof value !== "string") {
    return { isValid: false, message: "Profile image must be a string." };
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return { isValid: true, value: "" };
  }

  if (trimmed.length > MAX_PROFILE_IMAGE_LENGTH) {
    return { isValid: false, message: "Profile image is too large." };
  }

  if (DATA_IMAGE_REGEX.test(trimmed) || isValidRemoteImageUrl(trimmed)) {
    return { isValid: true, value: trimmed };
  }

  return {
    isValid: false,
    message: "Profile image must be a valid https/http URL or data:image base64 string.",
  };
};

const recordActivity = async (userId, { action, details = "", route = "" }) => {
  const safeAction = normalizeWhitespace(action).slice(0, 80);

  if (!userId || !safeAction) return;

  const safeDetails = normalizeWhitespace(details).slice(0, 240);
  const safeRoute = normalizeWhitespace(route).slice(0, 120);

  await User.findByIdAndUpdate(userId, {
    $push: {
      activityHistory: {
        $each: [
          {
            action: safeAction,
            details: safeDetails,
            route: safeRoute,
            createdAt: new Date(),
          },
        ],
        $slice: -MAX_ACTIVITY_ITEMS,
      },
    },
  });
};

export const signup = async (req, res) => {
  const { username, email, password, firstName, lastName } = req.body;

  const cleanedFirstName = normalizeWhitespace(firstName);
  const cleanedLastName = normalizeWhitespace(lastName);
  const normalizedEmail = sanitize(email).toLowerCase();
  const resolvedUsername = (username || makeUsername(cleanedFirstName, cleanedLastName)).toLowerCase();

  if (!cleanedFirstName || !cleanedLastName || !normalizedEmail || !password) {
    return res.status(400).json({ message: "All required fields must be provided." });
  }

  if (cleanedFirstName.length < 2 || cleanedFirstName.length > 50 || cleanedLastName.length < 2 || cleanedLastName.length > 50) {
    return res.status(400).json({ message: "First and last name must be between 2 and 50 characters." });
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ message: "Password must be at least 8 characters long." });
  }

  try {
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: resolvedUsername }],
    });

    if (existingUser) {
      return res.status(409).json({
        message:
          existingUser.email === normalizedEmail
            ? "An account with this email already exists."
            : "This username is already taken.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: resolvedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      firstName: cleanedFirstName,
      lastName: cleanedLastName,
      activityHistory: [
        {
          action: "ACCOUNT_CREATED",
          details: "Account created successfully.",
          route: "/auth",
          createdAt: new Date(),
        },
      ],
    });

    return res.status(201).json({
      message: "Registration successful.",
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Signup error.", error: error.message });
  }
};

export const login = async (req, res) => {
  const { emailOrUsername, email, username, password } = req.body;
  const identifier = sanitize(emailOrUsername || email || username).toLowerCase();

  if (!identifier || !password) {
    return res.status(400).json({ message: "Email/username and password are required." });
  }

  try {
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password." });
    }

    await recordActivity(user._id, {
      action: "LOGIN",
      details: "Signed in to account.",
      route: "/auth",
    });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Login error.", error: error.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      user: formatUser(user),
      activityHistory: sortActivity(user.activityHistory),
    });
  } catch (error) {
    return res.status(500).json({ message: "Profile fetch error.", error: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  const { firstName, lastName, profileImage } = req.body;

  const updateData = {};
  const changedFields = [];

  if (firstName !== undefined) {
    const cleanedFirstName = normalizeWhitespace(firstName);

    if (cleanedFirstName.length < 2 || cleanedFirstName.length > 50) {
      return res.status(400).json({ message: "First name must be between 2 and 50 characters." });
    }

    updateData.firstName = cleanedFirstName;
    changedFields.push("first name");
  }

  if (lastName !== undefined) {
    const cleanedLastName = normalizeWhitespace(lastName);

    if (cleanedLastName.length < 2 || cleanedLastName.length > 50) {
      return res.status(400).json({ message: "Last name must be between 2 and 50 characters." });
    }

    updateData.lastName = cleanedLastName;
    changedFields.push("last name");
  }

  if (profileImage !== undefined) {
    const imageValidation = validateProfileImage(profileImage);

    if (!imageValidation.isValid) {
      return res.status(400).json({ message: imageValidation.message });
    }

    updateData.profileImage = imageValidation.value;
    changedFields.push(imageValidation.value ? "profile picture" : "profile picture removed");
  }

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ message: "Nothing to update." });
  }

  try {
    const user = await User.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    await recordActivity(user._id, {
      action: "PROFILE_UPDATED",
      details: `Updated ${changedFields.join(", ")}.`,
      route: "/profile",
    });

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: formatUser(updatedUser),
      activityHistory: sortActivity(updatedUser.activityHistory),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update profile.", error: error.message });
  }
};

export const changeUserPassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({ message: "Current password, new password, and confirm password are required." });
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ message: "New password must be at least 8 characters long." });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ message: "New password and confirm password do not match." });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({ message: "New password must be different from current password." });
  }

  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    await recordActivity(user._id, {
      action: "PASSWORD_CHANGED",
      details: "Password changed successfully.",
      route: "/profile",
    });

    return res.status(200).json({ message: "Password changed successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to change password.", error: error.message });
  }
};

export const addUserActivity = async (req, res) => {
  const { action, details, route } = req.body;
  const normalizedAction = normalizeWhitespace(action).toUpperCase().slice(0, 80);

  if (!normalizedAction) {
    return res.status(400).json({ message: "Activity action is required." });
  }

  try {
    const userExists = await User.exists({ _id: req.user.id });

    if (!userExists) {
      return res.status(404).json({ message: "User not found." });
    }

    await recordActivity(req.user.id, {
      action: normalizedAction,
      details: normalizeWhitespace(details || "Activity recorded."),
      route: normalizeWhitespace(route || ""),
    });

    return res.status(201).json({ message: "Activity captured." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to capture activity.", error: error.message });
  }
};

export const deleteUserAccount = async (req, res) => {
  const { password, confirmText } = req.body;

  if (!password || confirmText !== "DELETE") {
    return res.status(400).json({ message: "Password and DELETE confirmation are required." });
  }

  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password." });
    }

    await user.deleteOne();

    return res.status(200).json({ message: "Account deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete account.", error: error.message });
  }
};

const getExtensionFromType = (contentType = "") => {
  if (contentType.includes("image/png")) return "png";
  if (contentType.includes("image/webp")) return "webp";
  if (contentType.includes("image/gif")) return "gif";
  return "jpg";
};

const sanitizeFilename = (name = "image") =>
  name
    .replace(/[^a-z0-9-_ ]/gi, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 80) || "image";

export const downloadImage = async (req, res) => {
  const { url, name } = req.query;

  if (!url) {
    return res.status(400).json({ message: "Image URL is required." });
  }

  let imageUrl;
  try {
    imageUrl = new URL(url);
    if (!["http:", "https:"].includes(imageUrl.protocol)) {
      return res.status(400).json({ message: "Only http/https URLs are allowed." });
    }
  } catch (_error) {
    return res.status(400).json({ message: "Invalid image URL." });
  }

  try {
    const response = await fetch(imageUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    if (!response.ok) {
      return res.status(502).json({ message: "Failed to fetch image from source." });
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const extension = getExtensionFromType(contentType);
    const filename = `${sanitizeFilename(name || "image")}.${extension}`;
    const fileBuffer = Buffer.from(await response.arrayBuffer());

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    return res.status(200).send(fileBuffer);
  } catch (error) {
    return res.status(500).json({ message: "Image download failed.", error: error.message });
  }
};
