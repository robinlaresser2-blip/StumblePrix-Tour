"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const BackboneUser_1 = require("../../Models/BackboneUser");
const App = (0, express_1.Router)();
App.get("/ranking/tournaments", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = Math.min(parseInt(req.query.limit) || 50, 100);
        const skip = (page - 1) * limit;
        const [users, total] = await Promise.all([
            BackboneUser_1.BackboneUser.find({ TournamentsWon: { $gt: 0 } })
                .sort({ TournamentsWon: -1 })
                .skip(skip)
                .limit(limit)
                .select("UserId Username TournamentsWon")
                .lean(),
            BackboneUser_1.BackboneUser.countDocuments({ TournamentsWon: { $gt: 0 } }),
        ]);
        return res.status(200).json({
            success: true,
            page,
            limit,
            total,
            ranking: users.map((user, index) => ({
                position: skip + index + 1,
                userId: user.UserId,
                username: user.Username,
                tournamentsWon: user.TournamentsWon,
            })),
        });
    }
    catch (error) {
        console.error("[TournamentRanking] error:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch ranking" });
    }
});
App.get("/ranking/tournaments/user", async (req, res) => {
    try {
        const userId = req.headers["user-id"];
        if (!userId)
            return res.status(400).json({ success: false, message: "user-id header is required" });
        const user = await BackboneUser_1.BackboneUser.findOne({ UserId: userId })
            .select("UserId Username TournamentsWon")
            .lean();
        if (!user)
            return res.status(404).json({ success: false, message: "User not found" });
        const position = await BackboneUser_1.BackboneUser.countDocuments({ TournamentsWon: { $gt: user.TournamentsWon } }) + 1;
        return res.status(200).json({
            success: true,
            userId: user.UserId,
            username: user.Username,
            tournamentsWon: user.TournamentsWon,
            position,
        });
    }
    catch (error) {
        console.error("[TournamentRanking] user error:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch user data" });
    }
});
exports.default = {
    App,
    DefaultAPI: "/api",
};
