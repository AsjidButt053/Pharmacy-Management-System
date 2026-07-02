import passport from "passport";
import { User } from "../models/user.model.js";

const googleEnabled =
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CALLBACK_URL;

if (googleEnabled) {
    import("passport-google-oauth20").then(({ Strategy: GoogleStrategy }) => {
        passport.use(
            new GoogleStrategy(
                {
                    clientID: process.env.GOOGLE_CLIENT_ID,
                    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                    callbackURL: process.env.GOOGLE_CALLBACK_URL,
                },
                async (accessToken, refreshToken, profile, done) => {
                    try {
                        const email = profile.emails[0].value.toLowerCase();
                        const avatar = profile.photos[0]?.value;

                        let user = await User.findOne({
                            $or: [{ googleId: profile.id }, { email }],
                        });

                        if (user) {
                            if (!user.googleId) {
                                user.googleId = profile.id;
                                user.avatar = avatar;
                                user.isEmailVerified = true;
                                await user.save();
                            }
                            return done(null, user);
                        }

                        user = await User.create({
                            username:
                                profile.displayName.replace(/\s+/g, "").toLowerCase().slice(0, 30) +
                                "_" +
                                Date.now().toString().slice(-4),
                            email,
                            password: Math.random().toString(36) + Math.random().toString(36),
                            role: "pharmacy",
                            status: "active",
                            isEmailVerified: true,
                            googleId: profile.id,
                            avatar,
                        });

                        return done(null, user);
                    } catch (error) {
                        return done(error, null);
                    }
                }
            )
        );
    });
} else {
    console.warn("Google OAuth credentials not set — Google login disabled.");
}

export default passport;