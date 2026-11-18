"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackboneUser = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const PartyMemberSchema = new mongoose_1.Schema({
    UserId: { type: String, required: true },
    Username: { type: String, required: true },
    Status: { type: Number, required: true },
    IsPartyLeader: { type: Boolean, required: true, default: false },
    IsKicked: { type: Boolean, required: true, default: false },
}, { _id: false });
const MatchUserSchema = new mongoose_1.Schema({
    "@user-id": { type: String, required: true },
    "@team-id": { type: String, required: true },
    "@checked-in": { type: String, required: true },
    "@user-score": { type: String, required: true },
    "@team-score": { type: String, required: true },
    "@user-points": { type: String, required: true },
    "@team-points": { type: String, required: true },
    "@match-points": { type: String, required: true },
    "@match-winner": { type: String, required: true },
    "@nick": { type: String, required: true },
}, { _id: false });
const UserMatchSchema = new mongoose_1.Schema({
    id: { type: String, required: true },
    secret: { type: String, required: true },
    deadline: { type: Date, required: true },
    matchid: { type: Number, required: true },
    phaseid: { type: Number, required: true },
    groupid: { type: Number, required: true },
    roundid: { type: Number, required: true },
    playedgamecount: { type: Number, required: true, default: 0 },
    status: { type: Number, required: true },
    users: { type: [MatchUserSchema], required: true, default: [] },
    tournamentid: { type: String, required: true },
}, { _id: false });
const UserPositionSchema = new mongoose_1.Schema({
    groupid: { type: Number, required: true, default: 0 },
    matchloses: { type: Number, required: true, default: 0 },
    phaseid: { type: Number, required: true },
    rankposition: { type: Number, required: true, default: 0 },
    sameposition: { type: Number, required: true, default: 0 },
    totalpoints: { type: Number, required: true, default: 0 },
    totalrounds: { type: Number, required: true, default: 0 }
}, { _id: false });
const BackboneUserSchema = new mongoose_1.Schema({
    Username: { type: String, required: true, unique: true },
    UserId: { type: String, required: true, unique: true },
    TournamentsWon: { type: Number, required: true, unique: false, default: 0 },
    Tournaments: {
        type: Map,
        of: new mongoose_1.Schema({
            SignedUp: { type: Boolean, required: true, default: false },
            InviteId: { type: String, required: true },
            Status: { type: Number, required: true },
            AcceptedAt: { type: Date, required: true },
            PartyCode: { type: String, required: false, default: "" },
            KnockedOut: { type: Boolean, required: false, default: false },
            PartyMembers: { type: [PartyMemberSchema], default: [] },
            UserMatch: { type: UserMatchSchema, default: null, required: false },
            UserMatches: { type: [UserMatchSchema], default: [] },
            UserPosition: { type: [UserPositionSchema], default: [] },
            FinalPlace: { type: Number, required: false, default: 0 },
        }, { _id: false }),
        default: {},
    },
});
BackboneUserSchema.index({ "Tournaments.SignedUp": 1 });
BackboneUserSchema.index({ "Tournaments.UserPosition.phaseid": 1 });
BackboneUserSchema.index({ "Tournaments.UserPosition.groupid": 1 });
BackboneUserSchema.index({ "Tournaments.KnockedOut": 1 });
BackboneUserSchema.index({ "Tournaments.UserMatch.id": 1 });
BackboneUserSchema.index({ "Tournaments.PartyMembers.UserId": 1 });
BackboneUserSchema.index({ "Tournaments.InviteId": 1 });
BackboneUserSchema.index({ TournamentsWon: 1 });
BackboneUserSchema.index({ "Tournaments.SignedUp": 1, "Tournaments.KnockedOut": 1 });
BackboneUserSchema.index({ "Tournaments.UserPosition.phaseid": 1, "Tournaments.UserPosition.groupid": 1 });
BackboneUserSchema.index({ "Tournaments.UserMatch.id": 1, "Tournaments.UserMatch.status": 1 });
BackboneUserSchema.index({ "Tournaments.PartyMembers.UserId": 1, "Tournaments.PartyMembers.Status": 1 });
BackboneUserSchema.index({ "Tournaments.FinalPlace": 1 });
BackboneUserSchema.index({ "Tournaments.UserMatches.id": 1 });
BackboneUserSchema.index({ "Tournaments.AcceptedAt": 1 });
exports.BackboneUser = mongoose_1.default.model("BackboneUser", BackboneUserSchema, "Backbone Users");
