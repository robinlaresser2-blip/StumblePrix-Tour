"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetTournamentList = GetTournamentList;
const BackboneUser_1 = require("../../Models/BackboneUser");
const LPUser_1 = require("../../Models/LPUser");
const Tournament_1 = require("../../Models/Tournament");
const Config_1 = require("../Config");
const Properties_1 = require("../Settings/Properties");
const Rules_1 = require("../Settings/Rules");
const Logger_1 = require("../../Modules/Logger");
async function GetTournamentList(MaxResults, Page, AccessToken) {
    (0, Logger_1.dbg)(`GetTournamentList: request page=${Page} max=${MaxResults} accessTokenLen=${AccessToken?.length ?? 0}`);
    if (Page <= 0 || MaxResults <= 0) {
        (0, Logger_1.dbg)(`GetTournamentList: invalid pagination page=${Page} max=${MaxResults}`);
    }
    const LoginProviderUser = await LPUser_1.LPUser.findOne({ AccessToken }, { UserId: 1 }).lean();
    if (!LoginProviderUser) {
        (0, Logger_1.msg)(`GetTournamentList: no LPUser for accessToken len=${AccessToken?.length ?? 0}`);
        return {
            pagination: {
                currentPage: Page,
                maxResults: MaxResults,
                totalResultCount: 0,
            },
            tournaments: [],
        };
    }
    (0, Logger_1.dbg)(`GetTournamentList: lpUser=found userId=${LoginProviderUser.UserId ?? "n/a"}`);
    const [TotalCount, TournamentsData, DatabaseUser] = await Promise.all([
        Tournament_1.Tournament.countDocuments({ Status: { $ne: Config_1.TournamentStatus.Canceled } }),
        Tournament_1.Tournament.find({ Status: { $ne: Config_1.TournamentStatus.Canceled } })
            .skip((Page - 1) * MaxResults)
            .limit(MaxResults)
            .lean(),
        BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId }, { UserId: 1, Tournaments: 1 }),
    ]);
    (0, Logger_1.msg)(`GetTournamentList: total=${TotalCount} pageCount=${TournamentsData.length} page=${Page} max=${MaxResults}`);
    const DatabaseUserTournaments = DatabaseUser?.Tournaments || new Map();
    const hasMapGet = typeof DatabaseUserTournaments.get === "function";
    const tournamentsType = DatabaseUserTournaments?.constructor?.name ?? "unknown";
    let userTournamentCount = 0;
    if (hasMapGet) {
        userTournamentCount = DatabaseUserTournaments.size;
    }
    else if (DatabaseUserTournaments) {
        userTournamentCount = Object.keys(DatabaseUserTournaments).length;
    }
    (0, Logger_1.dbg)(`GetTournamentList: dbUser=${DatabaseUser ? "found" : "missing"} tournamentsType=${tournamentsType} hasMapGet=${hasMapGet} userTournamentCount=${userTournamentCount}`);
    if (!TournamentsData.length) {
        (0, Logger_1.dbg)("GetTournamentList: no tournaments found in db for current page");
    }
    const Now = new Date();
    const Tournaments = [];
    let skippedInviteOnlyNotInvited = 0;
    let inviteOnlyCount = 0;
    let invitedCount = 0;
    let signedUpCount = 0;
    for (let i = 0; i < TournamentsData.length; i++) {
        const Tour = TournamentsData[i];
        try {
            if (Tour.Status === Config_1.TournamentStatus.Canceled)
                continue;
            const Opens = Tour.SignupStart;
            const Starts = Tour.StartTime;
            const ForceRunning = Tour.Status === Config_1.TournamentStatus.Running || !!Tour.CurrentPhaseStarted;
            const EffectiveStarts = ForceRunning ? Now : Starts;
            const EffectiveOpens = ForceRunning
                ? new Date(Now.getTime() - 1000)
                : Opens;
            const EffectiveCloses = new Date(EffectiveStarts.getTime() - 75000);
            let Status = Config_1.TournamentStatus.NotStarted;
            if (Tour.Status === Config_1.TournamentStatus.Running || ForceRunning) {
                Status = Config_1.TournamentStatus.Running;
            }
            else if (Tour.Status !== Config_1.TournamentStatus.Finished) {
                if (Now < EffectiveOpens)
                    Status = Config_1.TournamentStatus.NotStarted;
                else if (Now <= EffectiveCloses)
                    Status = Config_1.TournamentStatus.InvitationOpen;
                else if (Now < EffectiveStarts)
                    Status = Config_1.TournamentStatus.InvitationClose;
            }
            if (Tour.Status === Config_1.TournamentStatus.Finished)
                Status = Config_1.TournamentStatus.Finished;
            const InvitationSetting = {
                requirements: [
                    {
                        "custom-requirement": [
                            {
                                "@name": "server_region",
                                "@value": (Tour.Region || "eu").toLowerCase(),
                            },
                        ],
                    },
                ],
            };
            if (Tour.EntryFee > 0) {
                InvitationSetting["entry-fee"] = [
                    {
                        item: [
                            {
                                "@amount": Tour.EntryFee.toString(),
                                "@type": "10",
                                "@id": Tour.PrizepoolId?.toString(),
                                "@external-id": "4",
                                "@add-to-pot": "1",
                            },
                        ],
                    },
                ];
            }
            const [RulesSettings, PrizesSettings, Properties] = await Promise.all([
                (0, Rules_1.GetRulesSettings)(Tour),
                (0, Rules_1.GetPrizesSettings)(Tour),
                (0, Properties_1.GetProperties)(Tour),
            ]);
            const TourIdStr = Tour.TournamentId.toString();
            const Info = DatabaseUserTournaments.get(TourIdStr);
            const IsAdmin = DatabaseUser && Tour.Properties?.AdminIds?.includes(DatabaseUser.UserId);
            const IsInviteOnly = Tour.Properties?.IsInvitationOnly;
            const IsInvited = DatabaseUser &&
                IsInviteOnly &&
                Tour.Properties?.InvitedIds?.includes(DatabaseUser.UserId);
            if (IsInviteOnly)
                inviteOnlyCount++;
            if (IsInvited)
                invitedCount++;
            if (Info?.SignedUp)
                signedUpCount++;
            const TournamentData = {
                id: Tour.TournamentId,
                type: Tour.TournamentType,
                status: Status,
                tournamenttime: Starts.toISOString(),
                cashStatus: 0,
                cashTournament: false,
                season: 1,
                seasonpart: 1,
                invitationopens: EffectiveOpens.toISOString(),
                invitationcloses: EffectiveCloses.toISOString(),
                maxinvites: Tour.MaxInvites,
                partysize: Tour.PartySize,
                currentinvites: Tour.CurrentInvites,
                phasecount: Tour.Phases.length,
                roundcount: Tour.RoundCount,
                sponsorimage: "",
                sponsorname: "",
                currentphaseid: Tour.CurrentPhaseId || 0,
                currentphasestarted: Tour.CurrentPhaseStarted?.toISOString() || null,
                nextphase: Tour.NextPhaseStarted?.toISOString() || null,
                name: Tour.TournamentName,
                image: null,
                icon: Tour.TournamentImage,
                "theme-color": Tour.TournamentColor,
                data: {
                    "tournament-data": {
                        "invitation-setting": [InvitationSetting],
                        "rules-setting": [RulesSettings],
                        "prize-setting": [PrizesSettings],
                        "property-setting": Properties,
                        "description-data": [
                            {
                                language: [
                                    {
                                        "@code": "en",
                                        name: [{ "#text": [{ value: Tour.TournamentName || "" }] }],
                                        policy: [{ "@url": "" }],
                                        general: [
                                            {
                                                "@main-icon": Tour.TournamentImage,
                                                "@theme-color": Tour.TournamentColor,
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                        "sponsor-data": [{ "@name": "", "@image": "" }],
                        "stream-data": [{ "@stream-link": Tour.Properties?.StreamURL }],
                    },
                },
                privateCode: null,
                inviteId: null,
                inviteAceptedAt: null,
                inviteDeclinedAt: null,
                inviteStatus: 0,
                invitePartyId: null,
                inviteIsPartyLeader: false,
                invitePartyCode: null,
                checkIn: false,
                prizeDelivered: null,
                userPlace: 0,
                isAdministrator: IsAdmin,
                openregistration: undefined,
                highlightsurl: null,
                streamurl: Tour.Properties?.StreamURL,
            };
            if (Info?.SignedUp) {
                if (IsInviteOnly && !IsInvited) {
                    skippedInviteOnlyNotInvited++;
                    continue;
                }
                TournamentData.inviteId = Info.InviteId?.toString() || null;
                TournamentData.invitePartyId = Info.InviteId?.toString() || null;
                TournamentData.inviteStatus = Config_1.TournamentUserStatus.Confirmed;
                TournamentData.inviteAceptedAt = Info.AcceptedAt?.toISOString() || null;
                TournamentData.checkIn = true;
                if (Tour.PartySize > 1) {
                    TournamentData.invitePartyCode = Info.PartyCode || null;
                }
                if (Info.PartyMembers) {
                    const CurrentUserInParty = Info.PartyMembers.find((member) => member.UserId === DatabaseUser?.UserId);
                    if (CurrentUserInParty) {
                        TournamentData.inviteIsPartyLeader =
                            CurrentUserInParty.IsPartyLeader;
                    }
                }
                if (Info.FinalPlace > 0) {
                    TournamentData.userPlace = Info.FinalPlace;
                    TournamentData.prizeDelivered = true;
                }
            }
            if (Info?.SignedUp && Status === Config_1.TournamentStatus.NotStarted && Now < EffectiveOpens) {
                Status = Config_1.TournamentStatus.InvitationOpen;
            }
            if ((IsInviteOnly && IsInvited) || !IsInviteOnly) {
                TournamentData.openregistration = 0;
            }
            TournamentData.status = Status;
            TournamentData.invitationopens = (Info?.SignedUp && Now < EffectiveOpens ? Now : EffectiveOpens).toISOString();
            Tournaments.push(TournamentData);
        }
        catch (error) {
            (0, Logger_1.dbg)(`GetTournamentList: build failed tournamentId=${Tour?.TournamentId ?? "unknown"} err=${error}`);
            throw error;
        }
    }
    (0, Logger_1.dbg)(`GetTournamentList: outputCount=${Tournaments.length} inviteOnly=${inviteOnlyCount} invited=${invitedCount} signedUp=${signedUpCount} skippedInviteOnlyNotInvited=${skippedInviteOnlyNotInvited}`);
    if (!Tournaments.length) {
        (0, Logger_1.dbg)("GetTournamentList: returning empty tournaments list");
    }
    return {
        pagination: {
            currentPage: Page,
            maxResults: MaxResults,
            totalResultCount: TotalCount,
        },
        tournaments: Tournaments,
    };
}
