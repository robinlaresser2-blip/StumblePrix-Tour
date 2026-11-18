"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const TournamentData_1 = require("../../Backbone/Logic/TournamentData");
const Constants_1 = require("../../Modules/Constants");
const App = (0, express_1.Router)();
const TournamentDataSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
const GetDataBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    getAllData: joi_1.default.number().required().valid(0, 1),
    readyForNextMatch: joi_1.default.number().required().valid(0, 1),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentGetData", async (req, res) => {
    try {
        const Data = await (0, TournamentData_1.TournamentGetData)(req.body.tournamentId, req.body.getAllData, req.body.readyForNextMatch, req.body.accessToken);
        res.json(Data).status(200);
    }
    catch (e) {
        if (e?.message?.startsWith("invalid tournamentid"))
            return res.status(404).json({});
        throw e;
    }
});
exports.default = {
    App,
    DefaultAPI: "/api/v2",
};
