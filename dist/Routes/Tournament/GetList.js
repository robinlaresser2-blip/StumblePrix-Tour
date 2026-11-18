"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const TournamentList_1 = require("../../Backbone/Logic/TournamentList");
const Constants_1 = require("../../Modules/Constants");
const Logger_1 = require("../../Modules/Logger");
const App = (0, express_1.Router)();
const TournamentListSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
const GetListBodySchema = joi_1.default
    .object({
    sinceDate: joi_1.default.date().required(),
    untilDate: joi_1.default.date().required(),
    maxResults: joi_1.default.number().required(),
    page: joi_1.default.number().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentGetList", async (req, res) => {
    const requestId = Math.random().toString(36).slice(2, 8);
    const startedAt = Date.now();
    const slowTimer = setTimeout(() => {
        (0, Logger_1.msg)(`tournamentGetList:${requestId} still processing after ${Date.now() - startedAt}ms`);
    }, 1000);
    (0, Logger_1.msg)(`tournamentGetList:${requestId} start page=${req.body.page} max=${req.body.maxResults} since=${req.body.sinceDate} until=${req.body.untilDate} accessTokenLen=${req.body.accessToken?.length ?? 0} unity=${req.headers["x-unity-version"]}`);
    try {
        const Data = await (0, TournamentList_1.GetTournamentList)(req.body.maxResults, req.body.page, req.body.accessToken);
        clearTimeout(slowTimer);
        (0, Logger_1.msg)(`tournamentGetList:${requestId} ok count=${Data.tournaments?.length ?? 0} durationMs=${Date.now() - startedAt}`);
        res.json(Data).status(200);
    }
    catch (error) {
        clearTimeout(slowTimer);
        (0, Logger_1.msg)(`tournamentGetList:${requestId} failed durationMs=${Date.now() - startedAt} err=${error}`);
        res.status(500).json({ error: "tournamentGetList_failed" });
    }
});
exports.default = {
    App,
    DefaultAPI: "/api/v2",
};
