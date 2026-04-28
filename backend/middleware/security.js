const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://livenza-frontend.onrender.com",
];

const parseAllowedOrigins = () => {
  const configuredOrigins = process.env.ALLOWED_ORIGINS;

  if (!configuredOrigins) {
    return DEFAULT_ALLOWED_ORIGINS;
  }

  return configuredOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const getAllowedOriginSet = () => new Set(parseAllowedOrigins());

module.exports.buildCorsOptions = () => {
  const allowedOrigins = [...getAllowedOriginSet()];

  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 204,
  };
};

module.exports.enforceTrustedOrigin = (req, res, next) => {
  const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

  if (safeMethods.has(req.method)) {
    return next();
  }

  const allowedOrigins = getAllowedOriginSet();
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const hasBearerToken =
    typeof req.headers.authorization === "string" &&
    req.headers.authorization.startsWith("Bearer ");

  if (origin && allowedOrigins.has(origin)) {
    return next();
  }

  if (referer) {
    try {
      const refererOrigin = new URL(referer).origin;
      if (allowedOrigins.has(refererOrigin)) {
        return next();
      }
    } catch (error) {
      return res.status(403).json({ error: "Blocked untrusted request origin" });
    }
  }

  if (hasBearerToken) {
    return next();
  }

  return res.status(403).json({ error: "Blocked untrusted request origin" });
};

module.exports.securityHeaders = (req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  if (req.secure || req.headers["x-forwarded-proto"] === "https") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  next();
};

module.exports.createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = "Too many requests, please try again later.",
} = {}) => {
  const requests = new Map();

  const cleanupTimer = setInterval(() => {
    const now = Date.now();

    for (const [key, entry] of requests.entries()) {
      if (entry.expiresAt <= now) {
        requests.delete(key);
      }
    }
  }, windowMs);

  if (typeof cleanupTimer.unref === "function") {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    const key = req.ip || req.headers["x-forwarded-for"] || "unknown";
    const now = Date.now();
    const currentEntry = requests.get(key);

    if (!currentEntry || currentEntry.expiresAt <= now) {
      requests.set(key, {
        count: 1,
        expiresAt: now + windowMs,
      });
      return next();
    }

    currentEntry.count += 1;

    if (currentEntry.count > max) {
      const retryAfterSeconds = Math.ceil((currentEntry.expiresAt - now) / 1000);
      res.setHeader("Retry-After", String(Math.max(retryAfterSeconds, 1)));
      return res.status(429).json({ error: message });
    }

    return next();
  };
};
