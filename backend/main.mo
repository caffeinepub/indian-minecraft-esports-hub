import Text "mo:core/Text";
import Map "mo:core/Map";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type UserRole = AccessControl.UserRole;

  public type PlayerRecord = {
    username : Text;
    passwordHash : Text;
    role : UserRole;
    profilePictureUrl : Text;
    favouriteGameMode : Text;
    bio : Text;
    var rank : Nat;
    var rankIsManual : Bool;
    var manualRank : ?Nat;
    var totalWins : Nat;
    var totalLosses : Nat;
    var totalMatchesPlayed : Nat;
    var kdr : Float;
    var totalKills : Nat;
    var totalDeaths : Nat;
    var winRate : Float;
    var currentWinStreak : Nat;
    var longestWinStreak : Nat;
    var mostPlayedGameMode : Text;
    var tournamentParticipations : Nat;
    var tournamentWins : Nat;
    var mvpAwards : Nat;
    var averageDamagePerGame : Float;
    var blocksPlaced : Nat;
    var blocksBroken : Nat;
    var playtimeHours : Float;
    registrationDate : Int;
  };

  public type PlayerRecordView = {
    username : Text;
    passwordHash : Text;
    role : UserRole;
    profilePictureUrl : Text;
    favouriteGameMode : Text;
    bio : Text;
    rank : Nat;
    rankIsManual : Bool;
    manualRank : ?Nat;
    totalWins : Nat;
    totalLosses : Nat;
    totalMatchesPlayed : Nat;
    kdr : Float;
    totalKills : Nat;
    totalDeaths : Nat;
    winRate : Float;
    currentWinStreak : Nat;
    longestWinStreak : Nat;
    mostPlayedGameMode : Text;
    tournamentParticipations : Nat;
    tournamentWins : Nat;
    mvpAwards : Nat;
    averageDamagePerGame : Float;
    blocksPlaced : Nat;
    blocksBroken : Nat;
    playtimeHours : Float;
    registrationDate : Int;
  };

  public type UserProfile = {
    username : Text;
    role : UserRole;
    profilePictureUrl : Text;
    favouriteGameMode : Text;
    bio : Text;
  };

  func toPlayerRecordView(player : PlayerRecord) : PlayerRecordView {
    {
      username = player.username;
      passwordHash = player.passwordHash;
      role = player.role;
      profilePictureUrl = player.profilePictureUrl;
      favouriteGameMode = player.favouriteGameMode;
      bio = player.bio;
      rank = player.rank;
      rankIsManual = player.rankIsManual;
      manualRank = player.manualRank;
      totalWins = player.totalWins;
      totalLosses = player.totalLosses;
      totalMatchesPlayed = player.totalMatchesPlayed;
      kdr = player.kdr;
      totalKills = player.totalKills;
      totalDeaths = player.totalDeaths;
      winRate = player.winRate;
      currentWinStreak = player.currentWinStreak;
      longestWinStreak = player.longestWinStreak;
      mostPlayedGameMode = player.mostPlayedGameMode;
      tournamentParticipations = player.tournamentParticipations;
      tournamentWins = player.tournamentWins;
      mvpAwards = player.mvpAwards;
      averageDamagePerGame = player.averageDamagePerGame;
      blocksPlaced = player.blocksPlaced;
      blocksBroken = player.blocksBroken;
      playtimeHours = player.playtimeHours;
      registrationDate = player.registrationDate;
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let players = Map.empty<Text, PlayerRecord>();
  let principalToUsername = Map.empty<Principal, Text>();
  var adminSecretCode = "20141560";

  do {
    if (not players.containsKey("Seaperplayz")) {
      let seaperplayz : PlayerRecord = {
        username = "Seaperplayz";
        passwordHash = "20252158";
        role = #admin;
        profilePictureUrl = "";
        favouriteGameMode = "";
        bio = "";
        var rank = 0;
        var rankIsManual = false;
        var manualRank = null;
        var totalWins = 0;
        var totalLosses = 0;
        var totalMatchesPlayed = 0;
        var kdr = 0.0;
        var totalKills = 0;
        var totalDeaths = 0;
        var winRate = 0.0;
        var currentWinStreak = 0;
        var longestWinStreak = 0;
        var mostPlayedGameMode = "";
        var tournamentParticipations = 0;
        var tournamentWins = 0;
        var mvpAwards = 0;
        var averageDamagePerGame = 0.0;
        var blocksPlaced = 0;
        var blocksBroken = 0;
        var playtimeHours = 0.0;
        registrationDate = Time.now();
      };
      players.add("Seaperplayz", seaperplayz);
    };
  };

  public shared ({ caller }) func registerAdmin(username : Text, passwordHash : Text, secretCode : Text) : async () {
    if (secretCode != adminSecretCode) {
      Runtime.trap("Invalid secret code. Registration failed.");
    };
    if (players.containsKey(username)) {
      Runtime.trap("Username already exists.");
    };
    if (username == "Seaperplayz") {
      Runtime.trap("Account with this username already exists. Cannot register.");
    };

    let newPlayer : PlayerRecord = {
      username;
      passwordHash;
      role = #admin;
      profilePictureUrl = "";
      favouriteGameMode = "";
      bio = "";
      var rank = 0;
      var rankIsManual = false;
      var manualRank = null;
      var totalWins = 0;
      var totalLosses = 0;
      var totalMatchesPlayed = 0;
      var kdr = 0.0;
      var totalKills = 0;
      var totalDeaths = 0;
      var winRate = 0.0;
      var currentWinStreak = 0;
      var longestWinStreak = 0;
      var mostPlayedGameMode = "";
      var tournamentParticipations = 0;
      var tournamentWins = 0;
      var mvpAwards = 0;
      var averageDamagePerGame = 0.0;
      var blocksPlaced = 0;
      var blocksBroken = 0;
      var playtimeHours = 0.0;
      registrationDate = Time.now();
    };

    players.add(username, newPlayer);
    principalToUsername.add(caller, username);
  };

  public shared ({ caller }) func registerPlayer(username : Text, passwordHash : Text) : async () {
    if (players.containsKey(username)) {
      Runtime.trap("Username already exists.");
    };
    if (username == "Seaperplayz") {
      Runtime.trap("Cannot register as this username. It is protected.");
    };

    let newPlayer : PlayerRecord = {
      username;
      passwordHash;
      role = #user;
      profilePictureUrl = "";
      favouriteGameMode = "";
      bio = "";
      var rank = 0;
      var rankIsManual = false;
      var manualRank = null;
      var totalWins = 0;
      var totalLosses = 0;
      var totalMatchesPlayed = 0;
      var kdr = 0.0;
      var totalKills = 0;
      var totalDeaths = 0;
      var winRate = 0.0;
      var currentWinStreak = 0;
      var longestWinStreak = 0;
      var mostPlayedGameMode = "";
      var tournamentParticipations = 0;
      var tournamentWins = 0;
      var mvpAwards = 0;
      var averageDamagePerGame = 0.0;
      var blocksPlaced = 0;
      var blocksBroken = 0;
      var playtimeHours = 0.0;
      registrationDate = Time.now();
    };

    players.add(username, newPlayer);
    principalToUsername.add(caller, username);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can fetch their profile");
    };
    switch (principalToUsername.get(caller)) {
      case (null) { null };
      case (?uname) {
        switch (players.get(uname)) {
          case (null) { null };
          case (?p) {
            ?{
              username = p.username;
              role = p.role;
              profilePictureUrl = p.profilePictureUrl;
              favouriteGameMode = p.favouriteGameMode;
              bio = p.bio;
            };
          };
        };
      };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save their profile");
    };
    switch (principalToUsername.get(caller)) {
      case (null) { Runtime.trap("No player record linked to this principal") };
      case (?uname) {
        switch (players.get(uname)) {
          case (null) { Runtime.trap("Player record not found") };
          case (?player) {
            let updated : PlayerRecord = {
              username = player.username;
              passwordHash = player.passwordHash;
              role = player.role;
              profilePictureUrl = profile.profilePictureUrl;
              favouriteGameMode = profile.favouriteGameMode;
              bio = profile.bio;
              var rank = player.rank;
              var rankIsManual = player.rankIsManual;
              var manualRank = player.manualRank;
              var totalWins = player.totalWins;
              var totalLosses = player.totalLosses;
              var totalMatchesPlayed = player.totalMatchesPlayed;
              var kdr = player.kdr;
              var totalKills = player.totalKills;
              var totalDeaths = player.totalDeaths;
              var winRate = player.winRate;
              var currentWinStreak = player.currentWinStreak;
              var longestWinStreak = player.longestWinStreak;
              var mostPlayedGameMode = player.mostPlayedGameMode;
              var tournamentParticipations = player.tournamentParticipations;
              var tournamentWins = player.tournamentWins;
              var mvpAwards = player.mvpAwards;
              var averageDamagePerGame = player.averageDamagePerGame;
              var blocksPlaced = player.blocksPlaced;
              var blocksBroken = player.blocksBroken;
              var playtimeHours = player.playtimeHours;
              registrationDate = player.registrationDate;
            };
            players.add(uname, updated);
          };
        };
      };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (principalToUsername.get(user)) {
      case (null) { null };
      case (?uname) {
        switch (players.get(uname)) {
          case (null) { null };
          case (?p) {
            ?{
              username = p.username;
              role = p.role;
              profilePictureUrl = p.profilePictureUrl;
              favouriteGameMode = p.favouriteGameMode;
              bio = p.bio;
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getPlayer(username : Text) : async PlayerRecordView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view player records");
    };
    switch (players.get(username)) {
      case (?player) { toPlayerRecordView(player) };
      case (null) { Runtime.trap("Player not found") };
    };
  };

  public query ({ caller }) func getAllPlayers() : async [PlayerRecordView] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Permission denied. Only admins can view all players.");
    };

    let weightedSort = func(a : PlayerRecord, b : PlayerRecord) : Order.Order {
      let aScore = a.totalWins.toFloat() * 3.0 + (a.totalKills.toFloat() * 0.5) + (a.tournamentWins.toFloat() * 10.0) + (a.mvpAwards.toFloat() * 5.0) - a.totalLosses.toFloat();
      let bScore = b.totalWins.toFloat() * 3.0 + (b.totalKills.toFloat() * 0.5) + (b.tournamentWins.toFloat() * 10.0) + (b.mvpAwards.toFloat() * 5.0) - b.totalLosses.toFloat();
      Float.compare(bScore, aScore);
    };

    players.values().toArray().sort(weightedSort).map(func(player) { toPlayerRecordView(player) });
  };

  public shared ({ caller }) func updatePlayerStats(
    username : Text,
    totalWins : Nat,
    totalLosses : Nat,
    totalMatchesPlayed : Nat,
    kdr : Float,
    totalKills : Nat,
    totalDeaths : Nat,
    winRate : Float,
    currentWinStreak : Nat,
    longestWinStreak : Nat,
    mostPlayedGameMode : Text,
    tournamentParticipations : Nat,
    tournamentWins : Nat,
    mvpAwards : Nat,
    averageDamagePerGame : Float,
    blocksPlaced : Nat,
    blocksBroken : Nat,
    playtimeHours : Float,
    profilePictureUrl : Text,
    favouriteGameMode : Text,
    bio : Text,
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Permission denied. Only admins can update player stats.");
    };

    switch (players.get(username)) {
      case (null) { Runtime.trap("Player record not found") };
      case (?player) {
        let updated : PlayerRecord = {
          username = player.username;
          passwordHash = player.passwordHash;
          role = player.role;
          profilePictureUrl;
          favouriteGameMode;
          bio;
          var rank = player.rank;
          var rankIsManual = player.rankIsManual;
          var manualRank = player.manualRank;
          var totalWins = totalWins;
          var totalLosses = totalLosses;
          var totalMatchesPlayed = totalMatchesPlayed;
          var kdr = kdr;
          var totalKills = totalKills;
          var totalDeaths = totalDeaths;
          var winRate = winRate;
          var currentWinStreak = currentWinStreak;
          var longestWinStreak = longestWinStreak;
          var mostPlayedGameMode = mostPlayedGameMode;
          var tournamentParticipations = tournamentParticipations;
          var tournamentWins = tournamentWins;
          var mvpAwards = mvpAwards;
          var averageDamagePerGame = averageDamagePerGame;
          var blocksPlaced = blocksPlaced;
          var blocksBroken = blocksBroken;
          var playtimeHours = playtimeHours;
          registrationDate = player.registrationDate;
        };
        players.add(username, updated);
      };
    };
  };

  public shared ({ caller }) func addPlayerRecord(username : Text, passwordHash : Text, role : UserRole) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Permission denied. Only admins can add player records.");
    };
    if (players.containsKey(username)) {
      Runtime.trap("Username already exists.");
    };

    let newPlayer : PlayerRecord = {
      username;
      passwordHash;
      role;
      profilePictureUrl = "";
      favouriteGameMode = "";
      bio = "";
      var rank = 0;
      var rankIsManual = false;
      var manualRank = null;
      var totalWins = 0;
      var totalLosses = 0;
      var totalMatchesPlayed = 0;
      var kdr = 0.0;
      var totalKills = 0;
      var totalDeaths = 0;
      var winRate = 0.0;
      var currentWinStreak = 0;
      var longestWinStreak = 0;
      var mostPlayedGameMode = "";
      var tournamentParticipations = 0;
      var tournamentWins = 0;
      var mvpAwards = 0;
      var averageDamagePerGame = 0.0;
      var blocksPlaced = 0;
      var blocksBroken = 0;
      var playtimeHours = 0.0;
      registrationDate = Time.now();
    };

    players.add(username, newPlayer);
  };

  public shared ({ caller }) func updateProfile(
    username : Text,
    profilePictureUrl : Text,
    favouriteGameMode : Text,
    bio : Text,
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be authenticated to update a profile.");
    };

    if (not AccessControl.isAdmin(accessControlState, caller)) {
      switch (principalToUsername.get(caller)) {
        case (null) { Runtime.trap("No player record linked to your principal.") };
        case (?callerUsername) {
          if (callerUsername != username) {
            Runtime.trap("Unauthorized: You can only update your own profile.");
          };
        };
      };
    };

    switch (players.get(username)) {
      case (null) { Runtime.trap("Player record not found.") };
      case (?player) {
        let updated : PlayerRecord = {
          username = player.username;
          passwordHash = player.passwordHash;
          role = player.role;
          profilePictureUrl;
          favouriteGameMode;
          bio;
          var rank = player.rank;
          var rankIsManual = player.rankIsManual;
          var manualRank = player.manualRank;
          var totalWins = player.totalWins;
          var totalLosses = player.totalLosses;
          var totalMatchesPlayed = player.totalMatchesPlayed;
          var kdr = player.kdr;
          var totalKills = player.totalKills;
          var totalDeaths = player.totalDeaths;
          var winRate = player.winRate;
          var currentWinStreak = player.currentWinStreak;
          var longestWinStreak = player.longestWinStreak;
          var mostPlayedGameMode = player.mostPlayedGameMode;
          var tournamentParticipations = player.tournamentParticipations;
          var tournamentWins = player.tournamentWins;
          var mvpAwards = player.mvpAwards;
          var averageDamagePerGame = player.averageDamagePerGame;
          var blocksPlaced = player.blocksPlaced;
          var blocksBroken = player.blocksBroken;
          var playtimeHours = player.playtimeHours;
          registrationDate = player.registrationDate;
        };
        players.add(username, updated);
      };
    };
  };

  public shared ({ caller }) func setManualRank(username : Text, rank : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Permission denied. Only admins can set manual ranks.");
    };

    switch (players.get(username)) {
      case (null) { Runtime.trap("Player not found") };
      case (?player) {
        player.rank := rank;
        player.rankIsManual := true;
        player.manualRank := ?rank;
        players.add(username, player);
      };
    };
  };

  public shared ({ caller }) func clearManualRank(username : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Permission denied. Only admins can clear manual rank overrides.");
    };

    switch (players.get(username)) {
      case (null) { Runtime.trap("Player not found") };
      case (?player) {
        player.rankIsManual := false;
        player.manualRank := null;
        players.add(username, player);
      };
    };
  };

  public query func getWeightedScore(username : Text) : async Float {
    switch (players.get(username)) {
      case (null) { Runtime.trap("Player not found") };
      case (?player) {
        player.totalWins.toFloat() * 3.0 +
        player.totalKills.toFloat() * 0.5 +
        player.tournamentWins.toFloat() * 10.0 +
        player.mvpAwards.toFloat() * 5.0 -
        player.totalLosses.toFloat()
      };
    };
  };

  public query func getAutoRankViaArray(username : Text) : async Nat {
    let weightedSort = func(a : (Text, PlayerRecord), b : (Text, PlayerRecord)) : Order.Order {
      let aScore = a.1.totalWins.toFloat() * 3.0 + (a.1.totalKills.toFloat() * 0.5) + (a.1.tournamentWins.toFloat() * 10.0) + (a.1.mvpAwards.toFloat() * 5.0) - a.1.totalLosses.toFloat();
      let bScore = b.1.totalWins.toFloat() * 3.0 + (b.1.totalKills.toFloat() * 0.5) + (b.1.tournamentWins.toFloat() * 10.0) + (b.1.mvpAwards.toFloat() * 5.0) - b.1.totalLosses.toFloat();
      Float.compare(bScore, aScore);
    };

    let sortedEntries = players.toArray().sort(weightedSort);

    var index = 0;
    for ((key, _player) in sortedEntries.values()) {
      if (key == username) { return index + 1 };
      index += 1;
    };
    0;
  };

  public query ({ caller }) func getAdminSecretCode() : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Permission denied. Only admins can access the secret code.");
    };
    adminSecretCode;
  };

  public shared ({ caller }) func changeAdminSecretCode(currentPassword : Text, newCode : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Permission denied. Only admins can change the secret code.");
    };

    switch (principalToUsername.get(caller)) {
      case (null) { Runtime.trap("No player record linked to your principal.") };
      case (?uname) {
        switch (players.get(uname)) {
          case (null) { Runtime.trap("Admin player record not found.") };
          case (?player) {
            if (player.passwordHash != currentPassword) {
              Runtime.trap("Current password is incorrect.");
            };
          };
        };
      };
    };

    adminSecretCode := newCode;
  };

  public shared ({ caller }) func linkPrincipalToUsername(username : Text, passwordHash : Text) : async () {
    switch (players.get(username)) {
      case (null) { Runtime.trap("Player not found.") };
      case (?player) {
        if (player.passwordHash != passwordHash) {
          Runtime.trap("Invalid credentials.");
        };
        principalToUsername.add(caller, username);
      };
    };
  };

  public query ({ caller }) func getCallerUsername() : async ?Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be authenticated.");
    };
    principalToUsername.get(caller);
  };
};
