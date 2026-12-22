import jwt from "jsonwebtoken";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
};

export const setToken = (res, refreshToken) => {
  const decoded = jwt.decode(refreshToken);

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    expires: new Date(decoded.exp * 1000),
  });
};

export const clearToken = (res) => {
  res.clearCookie("refreshToken", cookieOptions);
};