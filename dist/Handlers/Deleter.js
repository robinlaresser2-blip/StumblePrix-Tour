"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TournamentCleaner = void 0;
const Tournament_1 = require("../Models/Tournament");
const Matches_1 = require("../Models/Matches");
const BackboneUser_1 = require("../Models/BackboneUser");
const Config_1 = require("../Backbone/Config");
class TournamentCleaner {
    static async Clean() {
        const FiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
        const Finished = await Tournament_1.Tournament.find({
            Status: Config_1.TournamentStatus.Finished,
            FinishedAt: { $lte: FiveMinsAgo },
        }).lean();
        for (const Tour of Finished) {
            try {
                const TournamentId = Tour.TournamentId.toString();
                await Matches_1.Match.deleteMany({ tournamentid: TournamentId });
                await BackboneUser_1.BackboneUser.updateMany({ [`Tournaments.${TournamentId}`]: { $exists: true } }, { $unset: { [`Tournaments.${TournamentId}`]: "" } });
                await Tournament_1.Tournament.deleteOne({ TournamentId });
            }
            catch (err) {
                console.error(`cleaner error for ${Tour.TournamentId}:`, err);
            }
        }
    }
    static async Start() {
        if (this.IsRunning)
            return;
        this.IsRunning = true;
        while (this.IsRunning) {
            try {
                await this.Clean();
            }
            catch (err) {
                console.error("cleaner error:", err);
            }
            await new Promise((r) => setTimeout(r, 60 * 1000));
        }
    }
    static Stop() {
        this.IsRunning = false;
    }
}
exports.TournamentCleaner = TournamentCleaner;
TournamentCleaner.IsRunning = false;
