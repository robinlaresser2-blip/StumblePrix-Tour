"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmoteEmojis = exports.EmoteGroupDefinitions = exports.SpecialEmotesNames = exports.Regions = exports.Emotes = exports.Scenes = exports.SceneTypes = exports.MapTypes = exports.OverrideTournamentMode = exports.TournamentRegion = exports.TournamentMode = exports.TournamentAcceptPartyStatus = exports.TournamentCreatePartyCodeStatus = exports.TournamentMatchStatus = exports.TournamentHubMatchStatus = exports.TournamentUserStatus = exports.TournamentPhaseType = exports.TournamentStatus = exports.TournamentType = exports.TournamentSignUpStatus = exports.JWT_SECRET = exports.PLAYERS_PER_GROUP = exports.IS_MAINTENANCE = void 0;
exports.IS_MAINTENANCE = false;
exports.PLAYERS_PER_GROUP = 100;
exports.JWT_SECRET = "5d82a2a96345715f0aa25c65a2c7568fca2fa10cf14c78ee57769cf9053cb6952f9c4a31baf9463d9b3d280ca337c05b8b1b125aa5b06c0588a4856da07428b2";
var TournamentSignUpStatus;
(function (TournamentSignUpStatus) {
    TournamentSignUpStatus[TournamentSignUpStatus["NotSigned"] = 0] = "NotSigned";
    TournamentSignUpStatus[TournamentSignUpStatus["Ok"] = 1] = "Ok";
    TournamentSignUpStatus[TournamentSignUpStatus["InvalidTournamentIdOrData"] = 2] = "InvalidTournamentIdOrData";
    TournamentSignUpStatus[TournamentSignUpStatus["RequirementsNotMet"] = 3] = "RequirementsNotMet";
    TournamentSignUpStatus[TournamentSignUpStatus["NotEnoughtForEntry"] = 4] = "NotEnoughtForEntry";
    TournamentSignUpStatus[TournamentSignUpStatus["NotOpenedForSignUp"] = 5] = "NotOpenedForSignUp";
    TournamentSignUpStatus[TournamentSignUpStatus["TournamentIsFull"] = 6] = "TournamentIsFull";
    TournamentSignUpStatus[TournamentSignUpStatus["DatabaseError"] = 7] = "DatabaseError";
})(TournamentSignUpStatus || (exports.TournamentSignUpStatus = TournamentSignUpStatus = {}));
var TournamentType;
(function (TournamentType) {
    TournamentType[TournamentType["GenericTournament"] = 0] = "GenericTournament";
    TournamentType[TournamentType["PremiumTournament"] = 1] = "PremiumTournament";
    TournamentType[TournamentType["PrivateTournament"] = 2] = "PrivateTournament";
    TournamentType[TournamentType["TestingTournament"] = 3] = "TestingTournament";
})(TournamentType || (exports.TournamentType = TournamentType = {}));
var TournamentStatus;
(function (TournamentStatus) {
    TournamentStatus[TournamentStatus["Unknown"] = -1] = "Unknown";
    TournamentStatus[TournamentStatus["NotStarted"] = 0] = "NotStarted";
    TournamentStatus[TournamentStatus["InvitationOpen"] = 1] = "InvitationOpen";
    TournamentStatus[TournamentStatus["InvitationClose"] = 2] = "InvitationClose";
    TournamentStatus[TournamentStatus["Finished"] = 3] = "Finished";
    TournamentStatus[TournamentStatus["Canceled"] = 4] = "Canceled";
    TournamentStatus[TournamentStatus["Running"] = 5] = "Running";
})(TournamentStatus || (exports.TournamentStatus = TournamentStatus = {}));
var TournamentPhaseType;
(function (TournamentPhaseType) {
    TournamentPhaseType[TournamentPhaseType["Arena"] = 1] = "Arena";
    TournamentPhaseType[TournamentPhaseType["SingleEliminationBracket"] = 2] = "SingleEliminationBracket";
    TournamentPhaseType[TournamentPhaseType["RoundRobin"] = 3] = "RoundRobin";
    TournamentPhaseType[TournamentPhaseType["DoubleEliminationBracket"] = 4] = "DoubleEliminationBracket";
    TournamentPhaseType[TournamentPhaseType["DynamicBrackets"] = 5] = "DynamicBrackets";
})(TournamentPhaseType || (exports.TournamentPhaseType = TournamentPhaseType = {}));
var TournamentUserStatus;
(function (TournamentUserStatus) {
    TournamentUserStatus[TournamentUserStatus["Unkown"] = -1] = "Unkown";
    TournamentUserStatus[TournamentUserStatus["Invited"] = 0] = "Invited";
    TournamentUserStatus[TournamentUserStatus["Confirmed"] = 1] = "Confirmed";
    TournamentUserStatus[TournamentUserStatus["Declined"] = 2] = "Declined";
    TournamentUserStatus[TournamentUserStatus["PartyNotFull"] = 3] = "PartyNotFull";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignup"] = 4] = "ProcessingSignup";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignupFail"] = 5] = "ProcessingSignupFail";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignout"] = 6] = "ProcessingSignout";
    TournamentUserStatus[TournamentUserStatus["ProcessingSignoutFail"] = 7] = "ProcessingSignoutFail";
    TournamentUserStatus[TournamentUserStatus["KickedOutByAdmin"] = 8] = "KickedOutByAdmin";
})(TournamentUserStatus || (exports.TournamentUserStatus = TournamentUserStatus = {}));
var TournamentHubMatchStatus;
(function (TournamentHubMatchStatus) {
    TournamentHubMatchStatus[TournamentHubMatchStatus["NotInitialized"] = 0] = "NotInitialized";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectingToGameServerNetwork"] = 1] = "ConnectingToGameServerNetwork";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectingToMatch"] = 2] = "ConnectingToMatch";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectedWaitingForTeamatesToCheckIn"] = 3] = "ConnectedWaitingForTeamatesToCheckIn";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectedWaitingForMatchToFill"] = 4] = "ConnectedWaitingForMatchToFill";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectedWaitingForStart"] = 5] = "ConnectedWaitingForStart";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectedStartingMatch"] = 6] = "ConnectedStartingMatch";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectedMatchInProgress"] = 7] = "ConnectedMatchInProgress";
    TournamentHubMatchStatus[TournamentHubMatchStatus["ConnectedMatchFinished"] = 8] = "ConnectedMatchFinished";
    TournamentHubMatchStatus[TournamentHubMatchStatus["PartyNotReadyInTime"] = 9] = "PartyNotReadyInTime";
})(TournamentHubMatchStatus || (exports.TournamentHubMatchStatus = TournamentHubMatchStatus = {}));
var TournamentMatchStatus;
(function (TournamentMatchStatus) {
    TournamentMatchStatus[TournamentMatchStatus["Unkown"] = -1] = "Unkown";
    TournamentMatchStatus[TournamentMatchStatus["Created"] = 0] = "Created";
    TournamentMatchStatus[TournamentMatchStatus["WaitingForOpponent"] = 1] = "WaitingForOpponent";
    TournamentMatchStatus[TournamentMatchStatus["GameReady"] = 2] = "GameReady";
    TournamentMatchStatus[TournamentMatchStatus["GameInProgress"] = 3] = "GameInProgress";
    TournamentMatchStatus[TournamentMatchStatus["GameFinished"] = 4] = "GameFinished";
    TournamentMatchStatus[TournamentMatchStatus["MatchFinished"] = 5] = "MatchFinished";
    TournamentMatchStatus[TournamentMatchStatus["Closed"] = 8] = "Closed";
})(TournamentMatchStatus || (exports.TournamentMatchStatus = TournamentMatchStatus = {}));
var TournamentCreatePartyCodeStatus;
(function (TournamentCreatePartyCodeStatus) {
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["Unknown"] = -1] = "Unknown";
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["NotAttempted"] = 0] = "NotAttempted";
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["Ok"] = 1] = "Ok";
    TournamentCreatePartyCodeStatus[TournamentCreatePartyCodeStatus["InvalidTournamentId"] = 2] = "InvalidTournamentId";
})(TournamentCreatePartyCodeStatus || (exports.TournamentCreatePartyCodeStatus = TournamentCreatePartyCodeStatus = {}));
var TournamentAcceptPartyStatus;
(function (TournamentAcceptPartyStatus) {
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["Unknown"] = -1] = "Unknown";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["NotAttempted"] = 0] = "NotAttempted";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["Ok"] = 1] = "Ok";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["InviteNotExits"] = 2] = "InviteNotExits";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["InviteIsMalformed"] = 3] = "InviteIsMalformed";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["PartyIsFull"] = 4] = "PartyIsFull";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["PartyNoLongerExits"] = 5] = "PartyNoLongerExits";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["TournamentRegistrationClosed"] = 6] = "TournamentRegistrationClosed";
    TournamentAcceptPartyStatus[TournamentAcceptPartyStatus["UserIsNotSignedUp"] = 7] = "UserIsNotSignedUp";
})(TournamentAcceptPartyStatus || (exports.TournamentAcceptPartyStatus = TournamentAcceptPartyStatus = {}));
var TournamentMode;
(function (TournamentMode) {
    TournamentMode[TournamentMode["OneVsOne"] = 1] = "OneVsOne";
    TournamentMode[TournamentMode["TwoVsTwo"] = 2] = "TwoVsTwo";
    TournamentMode[TournamentMode["ThreeVsThree"] = 3] = "ThreeVsThree";
    TournamentMode[TournamentMode["FourVsFour"] = 4] = "FourVsFour";
})(TournamentMode || (exports.TournamentMode = TournamentMode = {}));
var TournamentRegion;
(function (TournamentRegion) {
    TournamentRegion["us"] = "North America (NA)";
    TournamentRegion["eu"] = "Europe (EU)";
    TournamentRegion["asia"] = "Asia (AS)";
    TournamentRegion["sa"] = "South America (SA)";
})(TournamentRegion || (exports.TournamentRegion = TournamentRegion = {}));
var OverrideTournamentMode;
(function (OverrideTournamentMode) {
    OverrideTournamentMode[OverrideTournamentMode["None"] = 0] = "None";
    OverrideTournamentMode[OverrideTournamentMode["Elimination"] = 1] = "Elimination";
})(OverrideTournamentMode || (exports.OverrideTournamentMode = OverrideTournamentMode = {}));
var MapTypes;
(function (MapTypes) {
    MapTypes["Elimination"] = "Elimination";
    MapTypes["Race"] = "Race";
    MapTypes["Team"] = "Team";
    MapTypes["Collect"] = "Collect";
    MapTypes["Driving"] = "Driving";
    MapTypes["Shooter"] = "Shooter";
    MapTypes["Race_Survive"] = "Race_Survive";
})(MapTypes || (exports.MapTypes = MapTypes = {}));
var SceneTypes;
(function (SceneTypes) {
    SceneTypes["L_037_UFO2"] = "Race";
    SceneTypes["level28_ufo"] = "Race";
    SceneTypes["L_049_AcidPool"] = "Elimination";
    SceneTypes["IPL_031_Plastic"] = "Elimination";
    SceneTypes["level27_orange"] = "Shooter";
    SceneTypes["IPL_034_OrangeGravity"] = "Shooter";
    SceneTypes["level19_block"] = "Elimination";
    SceneTypes["eventlevel8_block_endless"] = "Elimination";
    SceneTypes["eventlevel13_block_legendary"] = "Elimination";
    SceneTypes["level12_bomb"] = "Elimination";
    SceneTypes["level22_bot"] = "Elimination";
    SceneTypes["IPL_041_Cheese3"] = "Elimination";
    SceneTypes["level29_rollingtowers"] = "Race";
    SceneTypes["level6_hill"] = "Race";
    SceneTypes["eventlevel9_cannonchaos"] = "Race";
    SceneTypes["L_035_beachCarnival"] = "Race";
    SceneTypes["IPL_039_Cheese1"] = "Race";
    SceneTypes["IPL_033_OrangeDM"] = "Shooter";
    SceneTypes["level9_seesaw"] = "Race";
    SceneTypes["level8_honey"] = "Elimination";
    SceneTypes["level23_wheels"] = "Driving";
    SceneTypes["IPL_047_Flame"] = "Driving";
    SceneTypes["level4_pushy"] = "Race";
    SceneTypes["SSL_016_IceSki"] = "Race";
    SceneTypes["level3_ice"] = "Race";
    SceneTypes["level18_jungle"] = "Race";
    SceneTypes["eventlevel1_Star"] = "Elimination";
    SceneTypes["level15_laser"] = "Elimination";
    SceneTypes["level21_pillar"] = "Elimination";
    SceneTypes["level11_lava"] = "Race";
    SceneTypes["level16_temple"] = "Race";
    SceneTypes["IPL_038_Capital"] = "Race";
    SceneTypes["IPL_044_Coconut"] = "Race";
    SceneTypes["level32_mall"] = "Race";
    SceneTypes["level6_hill_nfl"] = "Race";
    SceneTypes["level7_moving"] = "Race";
    SceneTypes["IPL_050_Pizza"] = "Collect";
    SceneTypes["level20_paint"] = "Race";
    SceneTypes["level5_pivot"] = "Race";
    SceneTypes["StumblePrivStar"] = "Race";
    SceneTypes["StumblePrivHour"] = "Race";
    SceneTypes["StumblePrivLegendaryStar"] = "Race";
    SceneTypes["StumblePrivTracer"] = "Race";
    SceneTypes["level24_streamtiles"] = "Elimination";
    SceneTypes["L_036_purple"] = "Shooter";
    SceneTypes["SSL_011_SharkPirate"] = "Elimination";
    SceneTypes["SSL_014_Sharktanic"] = "Elimination";
    SceneTypes["eventlevel12_collectionRocket"] = "Collect";
    SceneTypes["eventlevel4_honeylg_hard"] = "Elimination";
    SceneTypes["eventlevel3_honeylg_medium"] = "Elimination";
    SceneTypes["eventlevel2_honeylg_easy"] = "Elimination";
    SceneTypes["level13_gravity"] = "Race";
    SceneTypes["level1_whirly"] = "Race";
    SceneTypes["level30_Jumping"] = "Race";
    SceneTypes["eventlevel10_terrortumble"] = "Race";
    SceneTypes["SSL_017_Vertigo"] = "Race_Survive";
    SceneTypes["SSL_017_Vertigo_Easy"] = "Race_Survive";
    SceneTypes["eventlevel6_lavasl"] = "Race";
    SceneTypes["eventlevel5_paintsl"] = "Race";
    SceneTypes["eventlevel7_pivotsl"] = "Race";
    SceneTypes["level14_slide"] = "Race";
    SceneTypes["SSL_015_slides"] = "Race";
    SceneTypes["IPL_048_Protractor"] = "Elimination";
    SceneTypes["L_042_Chicken"] = "Elimination";
    SceneTypes["level2_tile"] = "Race";
    SceneTypes["level25_collectcarrots"] = "Collect";
    SceneTypes["level26_JungleTemple"] = "Driving";
    SceneTypes["L_43_UFO3"] = "Elimination";
})(SceneTypes || (exports.SceneTypes = SceneTypes = {}));
var Scenes;
(function (Scenes) {
    Scenes["Abducted Avenue"] = "L_037_UFO2";
    Scenes["Abduction Avenue"] = "level28_ufo";
    Scenes["Acid Pool"] = "L_049_AcidPool";
    Scenes["Barbie Dream Star"] = "IPL_031_Plastic";
    Scenes["Blaster Base"] = "level27_orange";
    Scenes["Blaster Base Zero"] = "IPL_034_OrangeGravity";
    Scenes["Block Dash"] = "level19_block";
    Scenes["Block Dash Endless"] = "eventlevel8_block_endless";
    Scenes["Block Dash Legendary"] = "eventlevel13_block_legendary";
    Scenes["Bombardment"] = "level12_bomb";
    Scenes["Bot Bash"] = "level22_bot";
    Scenes["Bucket Mayhem"] = "IPL_041_Cheese3";
    Scenes["Burrito Bonanza"] = "level29_rollingtowers";
    Scenes["Cannon Climb"] = "level6_hill";
    Scenes["Cannonball Chaos"] = "eventlevel9_cannonchaos";
    Scenes["Crab's Landing"] = "L_035_beachCarnival";
    Scenes["Don't Be Jelly!"] = "IPL_039_Cheese1";
    Scenes["Elimination Base"] = "IPL_033_OrangeDM";
    Scenes["Floor Flip"] = "level9_seesaw";
    Scenes["Honey Drop"] = "level8_honey";
    Scenes["Hot Wheels Hustle"] = "level23_wheels";
    Scenes["Hot Wheels Yeti Run"] = "IPL_047_Flame";
    Scenes["Humble Stumble"] = "level4_pushy";
    Scenes["Ice Caramba"] = "SSL_016_IceSki";
    Scenes["Icy Heights"] = "level3_ice";
    Scenes["Jungle Roll"] = "level18_jungle";
    Scenes["Laser Dash"] = "eventlevel1_Star";
    Scenes["Laser Tracer"] = "level15_laser";
    Scenes["Lava Land"] = "level21_pillar";
    Scenes["Lava Rush"] = "level11_lava";
    Scenes["Lost Temple"] = "level16_temple";
    Scenes["Monopoly Rush"] = "IPL_038_Capital";
    Scenes["MrBeast's Dangerous Traps"] = "IPL_044_Coconut";
    Scenes["MrBeast's Warehouse"] = "level32_mall";
    Scenes["NFL Scramble"] = "level6_hill_nfl";
    Scenes["Over & Under"] = "level7_moving";
    Scenes["Pac-Man Power"] = "IPL_050_Pizza";
    Scenes["Paint Splash"] = "level20_paint";
    Scenes["Pivot Push"] = "level5_pivot";
    Scenes["Beast Star"] = "respawnStar";
    Scenes["Block Dash Legendary Endless"] = "infinitelegendary";
    Scenes["Laser Tracer Endless"] = "infinitelaser";
    Scenes["Laser Dash Endless"] = "infinitelaserStar";
    Scenes["Beast Endless"] = "respawnendless";
    Scenes["Beast Other Side"] = "respawnchicken";
    Scenes["Beast Laser Dash"] = "respawnlaserStar";
    Scenes["Beast Legendary"] = "respawnlegendary";
    Scenes["Beast Tracer"] = "respawnlaser";
    Scenes["Rush Hour"] = "level24_streamtiles";
    Scenes["Scaffold Stumble"] = "L_036_purple";
    Scenes["sh-ARRRRGH-ks!"] = "SSL_011_SharkPirate";
    Scenes["Sharkmuda Triangle"] = "SSL_014_Sharktanic";
    Scenes["SkyRocket Royale"] = "eventlevel12_collectionRocket";
    Scenes["Space Droooooop"] = "eventlevel4_honeylg_hard";
    Scenes["Space Drooop"] = "eventlevel3_honeylg_medium";
    Scenes["Space Drop"] = "eventlevel2_honeylg_easy";
    Scenes["Space Race"] = "level13_gravity";
    Scenes["Spin Go Round"] = "level1_whirly";
    Scenes["Stumble Cove"] = "level30_Jumping";
    Scenes["Stumble Trouble"] = "eventlevel10_terrortumble";
    Scenes["Stumble Up"] = "SSL_017_Vertigo";
    Scenes["Stumble Up EZ"] = "SSL_017_Vertigo_Easy";
    Scenes["Super Lava Slide"] = "eventlevel6_lavasl";
    Scenes["Super Paint Slide"] = "eventlevel5_paintsl";
    Scenes["Super Pivot Slide"] = "eventlevel7_pivotsl";
    Scenes["Super Slide"] = "level14_slide";
    Scenes["Super Waterpark"] = "SSL_015_slides";
    Scenes["Tetris Tumble"] = "IPL_048_Protractor";
    Scenes["The Other Side"] = "L_042_Chicken";
    Scenes["Tile Fall"] = "level2_tile";
    Scenes["Treasure Island"] = "level25_collectcarrots";
    Scenes["Turbo Temple"] = "level26_JungleTemple";
    Scenes["UFOMG!"] = "L_43_UFO3";
})(Scenes || (exports.Scenes = Scenes = {}));
var Emotes;
(function (Emotes) {
    Emotes[Emotes["Only Punch & Kick"] = -3] = "Only Punch & Kick";
    Emotes[Emotes["Hug Only"] = -5] = "Hug Only";
    Emotes[Emotes["Banana Only"] = -4] = "Banana Only";
    Emotes[Emotes["Punch Only"] = -2] = "Punch Only";
    Emotes[Emotes["Special Emotes"] = -1] = "Special Emotes";
    Emotes[Emotes["Happy"] = 1] = "Happy";
    Emotes[Emotes["Cry"] = 2] = "Cry";
    Emotes[Emotes["Angry"] = 3] = "Angry";
    Emotes[Emotes["Cool"] = 4] = "Cool";
    Emotes[Emotes["Thumbs Up"] = 5] = "Thumbs Up";
    Emotes[Emotes["Skull"] = 6] = "Skull";
    Emotes[Emotes["Crown"] = 7] = "Crown";
    Emotes[Emotes["Hug"] = 8] = "Hug";
    Emotes[Emotes["Punch"] = 9] = "Punch";
    Emotes[Emotes["Hi"] = 10] = "Hi";
    Emotes[Emotes["Ha Ha"] = 11] = "Ha Ha";
    Emotes[Emotes["GG"] = 12] = "GG";
    Emotes[Emotes["Kick"] = 13] = "Kick";
    Emotes[Emotes["Posing"] = 14] = "Posing";
    Emotes[Emotes["Backflip"] = 15] = "Backflip";
    Emotes[Emotes["Sleeping"] = 16] = "Sleeping";
    Emotes[Emotes["Handstand"] = 17] = "Handstand";
    Emotes[Emotes["Ripaska"] = 18] = "Ripaska";
    Emotes[Emotes["Spin"] = 19] = "Spin";
    Emotes[Emotes["Push Up"] = 20] = "Push Up";
    Emotes[Emotes["Victory"] = 21] = "Victory";
    Emotes[Emotes["Thumbs Down"] = 23] = "Thumbs Down";
    Emotes[Emotes["Dab"] = 24] = "Dab";
    Emotes[Emotes["ROFL"] = 25] = "ROFL";
    Emotes[Emotes["Let's Go"] = 26] = "Let's Go";
    Emotes[Emotes["Dab Emote"] = 27] = "Dab Emote";
    Emotes[Emotes["RIP"] = 28] = "RIP";
    Emotes[Emotes["Boo"] = 29] = "Boo";
    Emotes[Emotes["Boo Taunt"] = 30] = "Boo Taunt";
    Emotes[Emotes["Scared"] = 31] = "Scared";
    Emotes[Emotes["Red Card"] = 32] = "Red Card";
    Emotes[Emotes["Foam Hand"] = 33] = "Foam Hand";
    Emotes[Emotes["Happy Soccer Ball"] = 34] = "Happy Soccer Ball";
    Emotes[Emotes["Sad Soccer Ball"] = 35] = "Sad Soccer Ball";
    Emotes[Emotes["Too Cool"] = 36] = "Too Cool";
    Emotes[Emotes["Selfie"] = 37] = "Selfie";
    Emotes[Emotes["Lay On Ground"] = 38] = "Lay On Ground";
    Emotes[Emotes["Laughing At You"] = 39] = "Laughing At You";
    Emotes[Emotes["Shoulder Brush"] = 41] = "Shoulder Brush";
    Emotes[Emotes["Butt Shake"] = 42] = "Butt Shake";
    Emotes[Emotes["Plank"] = 43] = "Plank";
    Emotes[Emotes["<3"] = 44] = "<3";
    Emotes[Emotes["Sit"] = 45] = "Sit";
    Emotes[Emotes["Let's Snow"] = 46] = "Let's Snow";
    Emotes[Emotes["Merry Skull"] = 47] = "Merry Skull";
    Emotes[Emotes["Santa Thumbs Up"] = 49] = "Santa Thumbs Up";
    Emotes[Emotes["Cold"] = 50] = "Cold";
    Emotes[Emotes["Mad Cookie"] = 51] = "Mad Cookie";
    Emotes[Emotes["Present"] = 52] = "Present";
    Emotes[Emotes["Poop"] = 53] = "Poop";
    Emotes[Emotes["LOL"] = 54] = "LOL";
    Emotes[Emotes["Banana"] = 55] = "Banana";
    Emotes[Emotes["Capybara"] = 56] = "Capybara";
    Emotes[Emotes["Party Popper"] = 57] = "Party Popper";
    Emotes[Emotes["Year of the Rabbit"] = 58] = "Year of the Rabbit";
    Emotes[Emotes["Heart Eyes"] = 59] = "Heart Eyes";
    Emotes[Emotes["Holding Back"] = 60] = "Holding Back";
    Emotes[Emotes["Capybara Tie"] = 61] = "Capybara Tie";
    Emotes[Emotes["Oops!"] = 62] = "Oops!";
    Emotes[Emotes["Zzzzzz"] = 63] = "Zzzzzz";
    Emotes[Emotes["Goal!"] = 64] = "Goal!";
    Emotes[Emotes["Black Eye"] = 65] = "Black Eye";
    Emotes[Emotes["Football"] = 66] = "Football";
    Emotes[Emotes["KO!"] = 67] = "KO!";
    Emotes[Emotes["Broken Heart"] = 68] = "Broken Heart";
    Emotes[Emotes["OMG"] = 69] = "OMG";
    Emotes[Emotes["Red Packet"] = 70] = "Red Packet";
    Emotes[Emotes["The Wave"] = 71] = "The Wave";
    Emotes[Emotes["Bow"] = 72] = "Bow";
    Emotes[Emotes["The Robot"] = 73] = "The Robot";
    Emotes[Emotes["The Worm"] = 74] = "The Worm";
    Emotes[Emotes["Big Chicken"] = 75] = "Big Chicken";
    Emotes[Emotes["So Sad!"] = 76] = "So Sad!";
    Emotes[Emotes["Shadow Boxing"] = 77] = "Shadow Boxing";
    Emotes[Emotes["Crane Kick"] = 78] = "Crane Kick";
    Emotes[Emotes["Meditate"] = 79] = "Meditate";
    Emotes[Emotes["My Crown!"] = 80] = "My Crown!";
    Emotes[Emotes["Guitar Solo!"] = 81] = "Guitar Solo!";
    Emotes[Emotes["Champagne Shake"] = 82] = "Champagne Shake";
    Emotes[Emotes["Touchdown!"] = 83] = "Touchdown!";
    Emotes[Emotes["Griddy Dance"] = 84] = "Griddy Dance";
    Emotes[Emotes["Fire Punch"] = 85] = "Fire Punch";
    Emotes[Emotes["Angry Rabbid"] = 86] = "Angry Rabbid";
    Emotes[Emotes["Gym Flex"] = 87] = "Gym Flex";
    Emotes[Emotes["Samba Dance"] = 88] = "Samba Dance";
    Emotes[Emotes["Happy Rabbid"] = 89] = "Happy Rabbid";
    Emotes[Emotes["Sad Rabbid"] = 90] = "Sad Rabbid";
    Emotes[Emotes["Hang Loose"] = 91] = "Hang Loose";
    Emotes[Emotes["Happy Chibi"] = 92] = "Happy Chibi";
    Emotes[Emotes["Sad Chibi"] = 93] = "Sad Chibi";
    Emotes[Emotes["Mad Chibi"] = 94] = "Mad Chibi";
    Emotes[Emotes["DJ Moves"] = 95] = "DJ Moves";
    Emotes[Emotes["Going Super"] = 96] = "Going Super";
    Emotes[Emotes["Head Spin"] = 97] = "Head Spin";
    Emotes[Emotes["Surf Mime"] = 98] = "Surf Mime";
    Emotes[Emotes["Bunny Hop"] = 99] = "Bunny Hop";
    Emotes[Emotes["The Macarena"] = 100] = "The Macarena";
    Emotes[Emotes["Neon Heart"] = 101] = "Neon Heart";
    Emotes[Emotes["Neon Smiley Face"] = 102] = "Neon Smiley Face";
    Emotes[Emotes["Rainbow Wave"] = 103] = "Rainbow Wave";
    Emotes[Emotes["PBJ Dance"] = 104] = "PBJ Dance";
    Emotes[Emotes["Get Sturdy Dance"] = 105] = "Get Sturdy Dance";
    Emotes[Emotes["Ninja Run"] = 106] = "Ninja Run";
    Emotes[Emotes["Good Luck"] = 107] = "Good Luck";
    Emotes[Emotes["April Fools"] = 108] = "April Fools";
    Emotes[Emotes["Fool Guy Glasses"] = 109] = "Fool Guy Glasses";
    Emotes[Emotes["Easter Egg"] = 110] = "Easter Egg";
    Emotes[Emotes["Easter Bunny"] = 111] = "Easter Bunny";
    Emotes[Emotes["Angry Easter Bunny"] = 112] = "Angry Easter Bunny";
    Emotes[Emotes["Storm Cloud"] = 113] = "Storm Cloud";
    Emotes[Emotes["Raspberries"] = 114] = "Raspberries";
    Emotes[Emotes["UWU"] = 115] = "UWU";
    Emotes[Emotes["RIP YOU"] = 117] = "RIP YOU";
    Emotes[Emotes["Style Dance"] = 118] = "Style Dance";
    Emotes[Emotes["Fireworks Fire"] = 119] = "Fireworks Fire";
    Emotes[Emotes["Tiny Bike"] = 120] = "Tiny Bike";
    Emotes[Emotes["You Like Me!"] = 121] = "You Like Me!";
    Emotes[Emotes["Golden Banana"] = 122] = "Golden Banana";
    Emotes[Emotes["Wet Kick"] = 123] = "Wet Kick";
    Emotes[Emotes["Charged Hug"] = 124] = "Charged Hug";
    Emotes[Emotes["Pizza"] = 125] = "Pizza";
    Emotes[Emotes["Pirate"] = 126] = "Pirate";
    Emotes[Emotes["Checkered Flag"] = 127] = "Checkered Flag";
    Emotes[Emotes["Good/Evil"] = 128] = "Good/Evil";
    Emotes[Emotes["Flaming tire"] = 129] = "Flaming tire";
    Emotes[Emotes["Bullseye"] = 130] = "Bullseye";
    Emotes[Emotes["Pride Eyes"] = 131] = "Pride Eyes";
    Emotes[Emotes["Burning Heart"] = 132] = "Burning Heart";
    Emotes[Emotes["Twisted"] = 133] = "Twisted";
    Emotes[Emotes["Rainbow"] = 134] = "Rainbow";
    Emotes[Emotes["3D Glasses"] = 135] = "3D Glasses";
    Emotes[Emotes["No Cake 4U"] = 136] = "No Cake 4U";
    Emotes[Emotes["Make it Rain"] = 137] = "Make it Rain";
    Emotes[Emotes["Side Wiggle"] = 138] = "Side Wiggle";
    Emotes[Emotes["Fireworks Show"] = 139] = "Fireworks Show";
    Emotes[Emotes["2B or Not 2B"] = 140] = "2B or Not 2B";
    Emotes[Emotes["Exploding Money"] = 141] = "Exploding Money";
    Emotes[Emotes["UFO Abduction"] = 142] = "UFO Abduction";
    Emotes[Emotes["Stumble Praise"] = 144] = "Stumble Praise";
    Emotes[Emotes["Fire"] = 145] = "Fire";
    Emotes[Emotes["Devil"] = 146] = "Devil";
    Emotes[Emotes["Barf"] = 147] = "Barf";
    Emotes[Emotes["Unicorn Poop"] = 148] = "Unicorn Poop";
    Emotes[Emotes["USA Shades"] = 149] = "USA Shades";
    Emotes[Emotes["Barbie Smile"] = 150] = "Barbie Smile";
    Emotes[Emotes["Girl Power"] = 151] = "Girl Power";
    Emotes[Emotes["The Beast"] = 152] = "The Beast";
    Emotes[Emotes["Cash Money"] = 153] = "Cash Money";
    Emotes[Emotes["MrBeast"] = 154] = "MrBeast";
    Emotes[Emotes["MrBeast Case"] = 155] = "MrBeast Case";
    Emotes[Emotes["Ball"] = 156] = "Ball";
    Emotes[Emotes["Hamburger"] = 157] = "Hamburger";
    Emotes[Emotes["Ban Hammer"] = 158] = "Ban Hammer";
    Emotes[Emotes["Banana Common"] = 159] = "Banana Common";
    Emotes[Emotes["EZ"] = 160] = "EZ";
    Emotes[Emotes["Money Case"] = 161] = "Money Case";
    Emotes[Emotes["Seein' Stars"] = 162] = "Seein' Stars";
    Emotes[Emotes["Sad Ice Cream"] = 163] = "Sad Ice Cream";
    Emotes[Emotes["Money Gun"] = 164] = "Money Gun";
    Emotes[Emotes["Descending"] = 165] = "Descending";
    Emotes[Emotes["Super Thief"] = 166] = "Super Thief";
    Emotes[Emotes["Money Pallet"] = 167] = "Money Pallet";
    Emotes[Emotes["Loser"] = 168] = "Loser";
    Emotes[Emotes["Share the Wealth"] = 169] = "Share the Wealth";
    Emotes[Emotes["Playing Monopoly"] = 170] = "Playing Monopoly";
    Emotes[Emotes["I'm the boss"] = 171] = "I'm the boss";
    Emotes[Emotes["Go To Jail"] = 172] = "Go To Jail";
    Emotes[Emotes["Flip the Table"] = 173] = "Flip the Table";
    Emotes[Emotes["Invisibility"] = 174] = "Invisibility";
    Emotes[Emotes["Strength of Atlas"] = 175] = "Strength of Atlas";
    Emotes[Emotes["Zeus' Lightning"] = 176] = "Zeus' Lightning";
    Emotes[Emotes["Fire Cracker"] = 177] = "Fire Cracker";
    Emotes[Emotes["Mr Beast"] = 178] = "Mr Beast";
    Emotes[Emotes["Feastables"] = 179] = "Feastables";
    Emotes[Emotes["Beast Cracker"] = 180] = "Beast Cracker";
    Emotes[Emotes["Floor is Lava"] = 181] = "Floor is Lava";
    Emotes[Emotes["Spike Walls"] = 182] = "Spike Walls";
    Emotes[Emotes["Money Jump"] = 183] = "Money Jump";
    Emotes[Emotes["Big Red button"] = 184] = "Big Red button";
    Emotes[Emotes["Smurfette"] = 186] = "Smurfette";
    Emotes[Emotes["Kiai"] = 187] = "Kiai";
    Emotes[Emotes["Smurferous Pow"] = 188] = "Smurferous Pow";
    Emotes[Emotes["Go Blue"] = 189] = "Go Blue";
    Emotes[Emotes["Blah Bah Blah Bah Blah"] = 190] = "Blah Bah Blah Bah Blah";
    Emotes[Emotes["Stake through the Heart"] = 191] = "Stake through the Heart";
    Emotes[Emotes["Ghost"] = 192] = "Ghost";
    Emotes[Emotes["Boo Halloween"] = 193] = "Boo Halloween";
    Emotes[Emotes["Bats And Moon"] = 194] = "Bats And Moon";
    Emotes[Emotes["Zombie Pop"] = 195] = "Zombie Pop";
    Emotes[Emotes["Witch's Brew"] = 196] = "Witch's Brew";
    Emotes[Emotes["Maniac killer"] = 197] = "Maniac killer";
    Emotes[Emotes["Possessed"] = 198] = "Possessed";
    Emotes[Emotes["SpongeBob Waterworks"] = 199] = "SpongeBob Waterworks";
    Emotes[Emotes["Imagination"] = 200] = "Imagination";
    Emotes[Emotes["Carving the Turkey"] = 201] = "Carving the Turkey";
    Emotes[Emotes["Mariachi Dance of the Dead"] = 202] = "Mariachi Dance of the Dead";
    Emotes[Emotes["Catrin Dance of the Dead"] = 203] = "Catrin Dance of the Dead";
    Emotes[Emotes["Diwali Dance"] = 204] = "Diwali Dance";
    Emotes[Emotes["Ripping a Fart"] = 205] = "Ripping a Fart";
    Emotes[Emotes["Shocker"] = 206] = "Shocker";
    Emotes[Emotes["Skateboard Kickflip"] = 207] = "Skateboard Kickflip";
    Emotes[Emotes["Nunchucks"] = 208] = "Nunchucks";
    Emotes[Emotes["Cheerleader"] = 209] = "Cheerleader";
    Emotes[Emotes["Cactus Oooochhh!"] = 210] = "Cactus Oooochhh!";
    Emotes[Emotes["Happy Diwali"] = 211] = "Happy Diwali";
    Emotes[Emotes["Happy Thanksgiving"] = 212] = "Happy Thanksgiving";
    Emotes[Emotes["Turkey"] = 213] = "Turkey";
    Emotes[Emotes["Clown"] = 214] = "Clown";
    Emotes[Emotes["Right Left Slide"] = 215] = "Right Left Slide";
    Emotes[Emotes["Sweaty Grin"] = 216] = "Sweaty Grin";
    Emotes[Emotes["Beast Lightning"] = 217] = "Beast Lightning";
    Emotes[Emotes["Toss A Block"] = 218] = "Toss A Block";
    Emotes[Emotes["Merry Christmas"] = 220] = "Merry Christmas";
    Emotes[Emotes["Happy Hanukkah"] = 221] = "Happy Hanukkah";
    Emotes[Emotes["Happy Holidays"] = 222] = "Happy Holidays";
    Emotes[Emotes["Happy Kwanzaa"] = 223] = "Happy Kwanzaa";
    Emotes[Emotes["Candy Cane"] = 224] = "Candy Cane";
    Emotes[Emotes["Here Comes Santa Claus"] = 225] = "Here Comes Santa Claus";
    Emotes[Emotes["Freezing"] = 226] = "Freezing";
    Emotes[Emotes["Happy Ninja Day"] = 227] = "Happy Ninja Day";
    Emotes[Emotes["Bacon!!!"] = 228] = "Bacon!!!";
    Emotes[Emotes["Hot Cocoa"] = 229] = "Hot Cocoa";
    Emotes[Emotes["Warm Fire"] = 230] = "Warm Fire";
    Emotes[Emotes["Honk Honk!!!"] = 231] = "Honk Honk!!!";
    Emotes[Emotes["Mooooo!!!!"] = 232] = "Mooooo!!!!";
    Emotes[Emotes["Flying Snowball"] = 233] = "Flying Snowball";
    Emotes[Emotes["Snowball Throw"] = 234] = "Snowball Throw";
    Emotes[Emotes["Handsome Squidward"] = 235] = "Handsome Squidward";
    Emotes[Emotes["Surprised Patrick"] = 236] = "Surprised Patrick";
    Emotes[Emotes["Surprised SpongeBob"] = 237] = "Surprised SpongeBob";
    Emotes[Emotes["Gary"] = 238] = "Gary";
    Emotes[Emotes["Spatula Slap"] = 239] = "Spatula Slap";
    Emotes[Emotes["Karate Chop"] = 240] = "Karate Chop";
    Emotes[Emotes["The End"] = 241] = "The End";
    Emotes[Emotes["Diwali Candle"] = 242] = "Diwali Candle";
    Emotes[Emotes["Happy Dia De Los Muertos"] = 243] = "Happy Dia De Los Muertos";
    Emotes[Emotes["Sugar Skull"] = 244] = "Sugar Skull";
    Emotes[Emotes["Blue Cat Mushroom Hat"] = 246] = "Blue Cat Mushroom Hat";
    Emotes[Emotes["Giddy Up"] = 247] = "Giddy Up";
    Emotes[Emotes["TheBow"] = 248] = "TheBow";
    Emotes[Emotes["TheSprinkler"] = 249] = "TheSprinkler";
    Emotes[Emotes["Snake"] = 250] = "Snake";
    Emotes[Emotes["Mosh Pit"] = 251] = "Mosh Pit";
    Emotes[Emotes["Cool... Cool... Cool..."] = 252] = "Cool... Cool... Cool...";
    Emotes[Emotes["PAC-MAN"] = 253] = "PAC-MAN";
    Emotes[Emotes["Force Shield"] = 254] = "Force Shield";
    Emotes[Emotes["Corgi Floof"] = 255] = "Corgi Floof";
    Emotes[Emotes["Brain Freeze!!!"] = 256] = "Brain Freeze!!!";
    Emotes[Emotes["Yeet!"] = 257] = "Yeet!";
    Emotes[Emotes["Carnival Mask"] = 260] = "Carnival Mask";
    Emotes[Emotes["Tater Tot"] = 261] = "Tater Tot";
    Emotes[Emotes["Popped Bubble"] = 262] = "Popped Bubble";
    Emotes[Emotes["Be My Valentine"] = 263] = "Be My Valentine";
    Emotes[Emotes["Happy Valentine's Day"] = 264] = "Happy Valentine's Day";
    Emotes[Emotes["Love Heart"] = 265] = "Love Heart";
    Emotes[Emotes["Candy Hearts"] = 266] = "Candy Hearts";
    Emotes[Emotes["Happy Lunar New Year"] = 267] = "Happy Lunar New Year";
    Emotes[Emotes["Cupid's Arrow"] = 268] = "Cupid's Arrow";
    Emotes[Emotes["Beast Car"] = 271] = "Beast Car";
    Emotes[Emotes["Crash Test"] = 272] = "Crash Test";
    Emotes[Emotes["I Have the Power"] = 273] = "I Have the Power";
    Emotes[Emotes["He-Man Landing"] = 274] = "He-Man Landing";
    Emotes[Emotes["Portal"] = 275] = "Portal";
    Emotes[Emotes["He Slimed Me!"] = 276] = "He Slimed Me!";
    Emotes[Emotes["P.K.E. Meter"] = 277] = "P.K.E. Meter";
    Emotes[Emotes["Butt Slap"] = 278] = "Butt Slap";
    Emotes[Emotes["Score Card 1"] = 279] = "Score Card 1";
    Emotes[Emotes["Score Card 10"] = 280] = "Score Card 10";
    Emotes[Emotes["Elbow Dance"] = 281] = "Elbow Dance";
    Emotes[Emotes["Irish Dance"] = 282] = "Irish Dance";
    Emotes[Emotes["Kick Back"] = 283] = "Kick Back";
    Emotes[Emotes["White Flag"] = 284] = "White Flag";
    Emotes[Emotes["Umbrella Flip"] = 285] = "Umbrella Flip";
    Emotes[Emotes["DJ Stumble"] = 286] = "DJ Stumble";
    Emotes[Emotes["Dodge Ball"] = 287] = "Dodge Ball";
    Emotes[Emotes["Atomic Elbow"] = 288] = "Atomic Elbow";
    Emotes[Emotes["Paper Lantern"] = 289] = "Paper Lantern";
    Emotes[Emotes["Lantern Fleet"] = 290] = "Lantern Fleet";
    Emotes[Emotes["Calling the Dragon"] = 291] = "Calling the Dragon";
    Emotes[Emotes["Front Side Shifty"] = 293] = "Front Side Shifty";
    Emotes[Emotes["Look At Me"] = 295] = "Look At Me";
    Emotes[Emotes["Skyway Shuffle"] = 296] = "Skyway Shuffle";
    Emotes[Emotes["The Crippler"] = 297] = "The Crippler";
    Emotes[Emotes["Level MC"] = 298] = "Level MC";
    Emotes[Emotes["Pop Singer"] = 299] = "Pop Singer";
    Emotes[Emotes["Fly Like a Bird"] = 300] = "Fly Like a Bird";
    Emotes[Emotes["Bow Epic"] = 301] = "Bow Epic";
    Emotes[Emotes["#1 Boss"] = 302] = "#1 Boss";
    Emotes[Emotes["Sensei"] = 303] = "Sensei";
    Emotes[Emotes["King Stumbler"] = 304] = "King Stumbler";
    Emotes[Emotes["Sword Spin"] = 305] = "Sword Spin";
    Emotes[Emotes["Tree Planting"] = 309] = "Tree Planting";
    Emotes[Emotes["Mage Five!"] = 310] = "Mage Five!";
    Emotes[Emotes["Goodberries"] = 311] = "Goodberries";
    Emotes[Emotes["Lute Strum"] = 312] = "Lute Strum";
    Emotes[Emotes["Mage Hand Wave"] = 313] = "Mage Hand Wave";
    Emotes[Emotes["Bees!"] = 314] = "Bees!";
    Emotes[Emotes["Garden Table Flip"] = 315] = "Garden Table Flip";
    Emotes[Emotes["Chicken"] = 316] = "Chicken";
    Emotes[Emotes["This Is Fine"] = 317] = "This Is Fine";
    Emotes[Emotes["Vault Boy"] = 318] = "Vault Boy";
    Emotes[Emotes["Trash"] = 319] = "Trash";
    Emotes[Emotes["D20 Roll"] = 320] = "D20 Roll";
    Emotes[Emotes["Roll 20!"] = 321] = "Roll 20!";
    Emotes[Emotes["Critical Failure"] = 322] = "Critical Failure";
    Emotes[Emotes["Critical Success"] = 323] = "Critical Success";
    Emotes[Emotes["Buzz"] = 324] = "Buzz";
    Emotes[Emotes["Pranked!"] = 325] = "Pranked!";
    Emotes[Emotes["Fainted"] = 326] = "Fainted";
    Emotes[Emotes["Aerial"] = 327] = "Aerial";
    Emotes[Emotes["Sad Kick"] = 328] = "Sad Kick";
    Emotes[Emotes["Bored"] = 329] = "Bored";
    Emotes[Emotes["Skeletor Laugh"] = 330] = "Skeletor Laugh";
    Emotes[Emotes["Grayskull"] = 331] = "Grayskull";
    Emotes[Emotes["Snake Mountain"] = 332] = "Snake Mountain";
    Emotes[Emotes["Leprechaun Thumbs Up"] = 333] = "Leprechaun Thumbs Up";
    Emotes[Emotes["Broken Easter Egg"] = 335] = "Broken Easter Egg";
    Emotes[Emotes["Ghostbusters"] = 336] = "Ghostbusters";
    Emotes[Emotes["Slimer"] = 337] = "Slimer";
    Emotes[Emotes["Gnomed Laugh"] = 338] = "Gnomed Laugh";
    Emotes[Emotes["Gnome Life"] = 339] = "Gnome Life";
    Emotes[Emotes["Salty"] = 340] = "Salty";
    Emotes[Emotes["Cry-Baby"] = 341] = "Cry-Baby";
    Emotes[Emotes["First Steps"] = 342] = "First Steps";
    Emotes[Emotes["Fast Learner"] = 343] = "Fast Learner";
    Emotes[Emotes["Bachelor of Stumbling"] = 344] = "Bachelor of Stumbling";
    Emotes[Emotes["Stumbler of the Month"] = 345] = "Stumbler of the Month";
    Emotes[Emotes["Zen"] = 346] = "Zen";
    Emotes[Emotes["Power Jump"] = 347] = "Power Jump";
    Emotes[Emotes["Surprised Leo"] = 348] = "Surprised Leo";
    Emotes[Emotes["Crazy Michelangelo"] = 349] = "Crazy Michelangelo";
    Emotes[Emotes["Enlightened Donatello"] = 350] = "Enlightened Donatello";
    Emotes[Emotes["Intrigued Raphael"] = 351] = "Intrigued Raphael";
    Emotes[Emotes["Biceps Flex"] = 352] = "Biceps Flex";
    Emotes[Emotes["Mom's Spaghetti"] = 353] = "Mom's Spaghetti";
    Emotes[Emotes["Spicy"] = 354] = "Spicy";
    Emotes[Emotes["Soda Crush"] = 355] = "Soda Crush";
    Emotes[Emotes["Paper Bag"] = 356] = "Paper Bag";
})(Emotes || (exports.Emotes = Emotes = {}));
var Regions;
(function (Regions) {
    Regions["Europe"] = "eu";
    Regions["Middle East"] = "tr";
    Regions["North America"] = "us";
    Regions["Us West"] = "usw";
    Regions["Central America"] = "ussc";
    Regions["South America"] = "sa";
    Regions["Asia"] = "asia";
    Regions["India"] = "in";
})(Regions || (exports.Regions = Regions = {}));
exports.SpecialEmotesNames = [
    "Hug",
    "Charged Hug",
    "Kick",
    "Wet Kick",
    "Punch",
    "Fire Punch",
    "Golden Banana",
    "Banana",
    "MrBeast Case",
    "Ball",
    "Invisibility",
    "Beast Lightning",
    "Toss A Block",
    "Snowball Throw",
    "Spatula Slap",
    "Karate Chop",
    "Force Shield",
    "Sword Spin",
    "D20 Roll",
];
exports.EmoteGroupDefinitions = {
    Punch: { mask: 1, emotes: ["Punch", "Fire Punch"] },
    Kick: { mask: 2, emotes: ["Kick", "Wet Kick"] },
    Banana: { mask: 4, emotes: ["Banana", "Golden Banana"] },
    Hug: { mask: 8, emotes: ["Hug", "Charged Hug"] },
    Ball: { mask: 16, emotes: ["Ball"] },
    Block: { mask: 32, emotes: ["Toss A Block"] },
    Snowball: { mask: 64, emotes: ["Snowball Throw"] },
    Spatula: { mask: 128, emotes: ["Spatula Slap"] },
    Karate: { mask: 256, emotes: ["Karate Chop"] },
    Shield: { mask: 512, emotes: ["Force Shield"] },
    Lightning: { mask: 1024, emotes: ["Beast Lightning"] },
    Invisibility: { mask: 2048, emotes: ["Invisibility"] },
    "MrBeast Case": { mask: 4096, emotes: ["MrBeast Case"] },
    Sword: { mask: 8192, emotes: ["Sword Spin"] },
    Dice: { mask: 16384, emotes: ["D20 Roll"] }
};
exports.EmoteEmojis = {
    "Fire Punch": "<:FirePunch:1455615127150792735>",
    "Punch": "<:Punch:1482437922618609714>",
    "Charged Hug": "<:ChargedHug:1482437914997686303>",
    "Hug": "<:Heart:1468371398236835956>",
    "Golden Banana": "<:GoldenBanana:1455614942920314891>",
    "Force Shield": "<:forceshield:1454665668405497951>",
    "Toss A Block": "<:Tetris:1455614207566549083>",
    "MrBeast Case": "<:MrBeastCase:1482437933200838889>",
    "Karate Chop": "<:KarateChop:1482437921180225606>",
    "Snowball Throw": "<:SnowballThrow:1482437934949990563>",
    "Wet Kick": "<:WaterKick:1482437939966251138>",
    "Kick": "<:Kick:1482437919594643498>",
    "Spatula Slap": "<:EmoteEspatula:1455615184419688708>",
    "Beast Lightning": "<:LightningBolt:1482437931137372360>",
    "Ball": "<:VolleyBall:1455614924570103902>",
    "Invisibility": "<:Invisibility:1455615186131091648>",
    "Sword Spin": "<:SwordSpin:1467210574051020820>",
    "D20 Roll": "<:D20roll:1467210599057588235>",
};
