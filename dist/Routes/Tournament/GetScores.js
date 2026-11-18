"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const GetScores_1 = require("../../Backbone/Logic/GetScores");
const Constants_1 = require("../../Modules/Constants");
const App = (0, express_1.Router)();
const GetScoresSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
const GetScoresBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    phaseId: joi_1.default.number().required(),
    groupId: joi_1.default.number().required(),
    maxResults: joi_1.default.number().required(),
    page: joi_1.default.number().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentGetScores", async (req, res) => {
    try {
        const Data = await (0, GetScores_1.GetScores)(req.body.tournamentId.toString(), req.body.phaseId, req.body.groupId, req.body.maxResults, req.body.page);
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
    DefaultAPI: "/api/v1",
};
