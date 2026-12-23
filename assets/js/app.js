const Deck = {
    CurrentCards : [],

    SuitConstructor : {
        "2" : [0, 0],
        "3" : [0, 0, 0],
        "4" : [1, 1],
        "5" : [1, 0, 1],
        "6" : [1, 1, 1],
        "7" : [1, 0, 1, 1],
        "8" : [1, 1, 1, 1],
        "9" : [1, 1, 0, 1, 1],
        "10" : [1, 1, 1, 1, 1],
    },

    GetSpecialNumber : (function(num) {
        switch(num) {
            case "11": return "J";
            case "12": return "Q";
            case "13": return "K";
            case "14": return "A";
            default: return num;
        }
    }),

    GetDefaultDeck : (function() { return [
        {Suit : "Spade", Number : "2"},
        {Suit : "Spade", Number : "3"},
        {Suit : "Spade", Number : "4"},
        {Suit : "Spade", Number : "5"},
        {Suit : "Spade", Number : "6"},
        {Suit : "Spade", Number : "7"},
        {Suit : "Spade", Number : "8"},
        {Suit : "Spade", Number : "9"},
        {Suit : "Spade", Number : "10"},
        {Suit : "Spade", Number : "11"},
        {Suit : "Spade", Number : "12"},
        {Suit : "Spade", Number : "13"},
        {Suit : "Spade", Number : "14"},

        {Suit : "Club", Number : "2"},
        {Suit : "Club", Number : "3"},
        {Suit : "Club", Number : "4"},
        {Suit : "Club", Number : "5"},
        {Suit : "Club", Number : "6"},
        {Suit : "Club", Number : "7"},
        {Suit : "Club", Number : "8"},
        {Suit : "Club", Number : "9"},
        {Suit : "Club", Number : "10"},
        {Suit : "Club", Number : "11"},
        {Suit : "Club", Number : "12"},
        {Suit : "Club", Number : "13"},
        {Suit : "Club", Number : "14"},

        {Suit : "Heart", Number : "2"},
        {Suit : "Heart", Number : "3"},
        {Suit : "Heart", Number : "4"},
        {Suit : "Heart", Number : "5"},
        {Suit : "Heart", Number : "6"},
        {Suit : "Heart", Number : "7"},
        {Suit : "Heart", Number : "8"},
        {Suit : "Heart", Number : "9"},
        {Suit : "Heart", Number : "10"},

        {Suit : "Diamond", Number : "2"},
        {Suit : "Diamond", Number : "3"},
        {Suit : "Diamond", Number : "4"},
        {Suit : "Diamond", Number : "5"},
        {Suit : "Diamond", Number : "6"},
        {Suit : "Diamond", Number : "7"},
        {Suit : "Diamond", Number : "8"},
        {Suit : "Diamond", Number : "9"},
        {Suit : "Diamond", Number : "10"},
    ]})
}

const Health = {
    CurrentHealth : 20,
    MaxHealth : 20,

    HasHealed : false,

    DoDelta : (function (amount) {
        this.CurrentHealth += Number(amount);
        this.CurrentHealth = Math.max(0, this.CurrentHealth);
        this.CurrentHealth = Math.min(this.CurrentHealth, this.MaxHealth);

        $(".health-display").css("width", ((this.CurrentHealth / this.MaxHealth) * 100) + "%");
        $(".health-number").text(this.CurrentHealth + "/" + this.MaxHealth);

        if (amount == 0) SetHpSplash(HP_Splashes.GetString("Immune"), "#fff");
        else if (amount > 0) SetHpSplash(HP_Splashes.GetString("Heal"), "#0f5");
        else SetHpSplash(HP_Splashes.GetString("Damage"), "#f50");

        if (this.CurrentHealth == 0) DoGameOver();
    })
}

const HP_Splashes = {
    Strings : {
        Damage : ["OW", "OOF", "YEOWCH"],
        Heal : ["YUMMY", "NICE", "HP UP"],
        Immune : ["NOT A SCRATCH", "SHIELDED", "NO DAMAGE"]
    },

    GetString : (function (type) {
        const arr = this.Strings[type];
        return arr[Math.floor(Math.random() * (arr.length))];
    })
}

let PlayableCards = 0;
let EnemiesRemaining = 26;

//^ -----------------------------------
//^ jQuery Document Ready.
//^ -----------------------------------

$(document).ready(function () {

    Deck.CurrentCards = GenerateNewShuffledDeck();
    FillBlankCards();

    $(document).on("click", ".playable:not(.blank, .fading, .disabled)", function() {
        const number = $(this).attr("data-number");
        const suit = $(this).attr("data-suit");

        switch(suit) {
            case "Heart":
                HealUp(number, $(this));
                break;
                
            case "Diamond":
                EquipWeapon($(this));
                break;

            case "Spade":
            case "Club":
                ApplyDamage(number, $(this));
                break;

            default: return;
        }

        PlayableCards--;
        if (PlayableCards < 2) $(".draw").removeClass("disabled");
    });

    $(document).on("click", ".weapon:not(.blank)", function () {
        $(this).toggleClass("face-down");
    });

    $(document).on("click", ".draw:not(.disabled)", function () {
        FillBlankCards();
    });

    $(document).on("click", ".run:not(.disabled)", function () {
        RunBitchRun();
    });

    $(document).on("click", ".special", function () {
        $(".win-screen").fadeOut();
        $("#special-note").fadeIn();
    });

    $(document).on("click", ".restart", function () {
        location.reload();
    });

    $(document).on("click", ".close", function () {
        $("#info-note").fadeOut();
    });

    $(document).on("click", ".info-button", function () {
        $("#info-note").fadeIn();
    });

    $(document).on("click", ".greeting-switch", function () {
        const data = $(this).attr("data-switch");
        $(".greeting-section").fadeOut("slow");
        setTimeout(function () {DoGreetingAnimation(data);}, 1000);
    });

    $(document).on("click", ".easy-mode", function () {
        const val = $(".easy-mode").prop("checked");
        localStorage.setItem("ss2026-easy", val);
        location.reload();
    });

    $(document).on("click", ".skin-change", function () {
        const val = $("html").attr("data-skin") != "true";
        localStorage.setItem("ss2026-skin", val);

        $(".flash").fadeIn("fast", function () {
            $("html").attr("data-skin", val);
            $(".flash").fadeOut();
        });
    });

});

//^ -----------------------------------
//^ General functions.
//^ -----------------------------------

function GenerateNewShuffledDeck() {
    const newDeck = Deck.GetDefaultDeck();
    for (let i = newDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
    }

    return newDeck;
}

function FillBlankCards() {
    $(".run").removeClass("disabled");
    Health.HasHealed = false;
    PlayableCards = 4;

    $(".playable.blank").each(function() {
        const data = Deck.CurrentCards.pop();
        if (data) FillCard($(this), data.Suit, data.Number);
    });

    $(".remaining-cards").text(Deck.CurrentCards.length);
    $(".draw").addClass("disabled");
}

function FillCard(card, suit, number) {
    const info =
        $(`<div class='card-info'>
            <span class='card-number'> ${Deck.GetSpecialNumber(number)} </span>
            <img class="card-suit" src='assets/img/Suit_${suit}.svg' alt='${suit}'>
        </div>`);

    let content = $(`<div class='card-content'></div>`);

    if (number > 10) {
        content.append(`<div class='card-image'></div>`);
    } else {
        const construct = Deck.SuitConstructor[number];
        for (let i = 0; i < construct.length; i++) {
            const child = (construct[i] > 0) ?
                $(`<div class='suit-group'>
                    <img class="card-suit" src='assets/img/Suit_${suit}.svg' alt='${suit}'>
                    <img class="card-suit" src='assets/img/Suit_${suit}.svg' alt='${suit}'>
                    </div>`)
                :
                $(`<img class="card-suit" src='assets/img/Suit_${suit}.svg' alt='${suit}'>`);
            
            if (i >= Math.ceil(construct.length / 2)) child.addClass("flip");
            content.append(child);
        }
    }

    card.append(info);
    card.append(content);
    card.append(info.clone().addClass("flip"));

    card.attr("data-suit", suit);
    card.attr("data-number", number);

    card.removeClass("blank");
    card.addClass((suit == "Heart" || suit == "Diamond") ? "red" : "black");
}

function ClearCard(card, inmediate) {
    if (inmediate) {
        card.removeClass("red black fading");
        card.addClass("blank");

        card.attr("data-suit", null);
        card.attr("data-number", null);

        card.empty();
        return;
    }

    card.addClass("fading");
    card.fadeOut(250, function () {
        card.removeClass("red black fading");
        card.addClass("blank");

        card.attr("data-suit", null);
        card.attr("data-number", null);

        card.empty();
        card.show();
    });
}

function SetHpSplash(splash, color) {
    const span = $(".health-splash");
    span.text(splash + "!");
    span.css("color", color);
    
    span.fadeIn(100);
    setTimeout(function () {
        span.fadeOut(500);
    }, 500);
}

function GetWeapon() {
    const weapon = $(".weapon");
    if (weapon.hasClass("blank") || weapon.hasClass("face-down")) return null;
    return {Amount: weapon.attr("data-number"), LastEnemyValue: GetLastEnemyValue()};
}

function GetLastEnemyValue() {
    const leftover = $(".enemy-leftover")[0];
    if (leftover) return Number($(leftover).attr("data-number"));
    else return 999;
}

function AddEnemyLeftover(suit, number) {
    const leftover = $(`<div class='card enemy-leftover'></div>`);
    FillCard(leftover, suit, number);
    
    $(".weapon-container").prepend(leftover);
}

function ClearEnemyLeftovers() {
    $(".enemy-leftover").remove();
}

function RunBitchRun() {
    $(".playable:not(.blank)").each(function () {
        const suit = $(this).attr("data-suit");
        const number = $(this).attr("data-number");
        Deck.CurrentCards.unshift({Suit: suit, Number: number});

        ClearCard($(this), true);
    });

    FillBlankCards();
    $(".run").addClass("disabled");
}

function DoGameOver() {
    const restart = $(".game-over .restart");
    $(".game-over").fadeIn(1000, function() {
        restart.css("visibility", "visible")
            .hide()
            .fadeIn();
    });
}

function DoWinningScreen() {
    const div = $(".win-screen div");
    $(".win-screen").fadeIn(1000, function() {
        div.css("visibility", "visible")
            .hide()
            .fadeIn();
    });
}

function DoGreetingAnimation(data) {
    const greeting = $(".greeting");
    const section = $(`.greeting-section[data-greeting=${data}]`);
    const content = section.children();

    for (let i = 0; i < content.length; i++) {
        setTimeout(function () {
            $(content[i]).removeClass("invisible")
                .hide()
                .fadeIn();
        }, i * 1500);
    }

    greeting.show();
    section.show();

    if (data == "pst") {
        setTimeout(function () {
            greeting.fadeOut();
            $("#info-note").fadeIn();

            localStorage.setItem("ss2026-greeting", true);
        }, 5000);
    }
}

//^ -----------------------------------
//^ Card functions.
//^ -----------------------------------

function ApplyDamage(num, card) {
    const weapon = GetWeapon();

    if (weapon && weapon.LastEnemyValue > num) {
        let newDmg = weapon.Amount - num;
        if (newDmg > 0) newDmg = 0;

        Health.DoDelta(newDmg);
        AddEnemyLeftover(card.attr("data-suit"), card.attr("data-number"));
    }
    else Health.DoDelta(-num);

    ClearCard(card);
    EnemiesRemaining--;
    if (EnemiesRemaining <= 0 && Health.CurrentHealth > 0) DoWinningScreen();
}

function HealUp(num, card) {
    if (!Health.HasHealed) Health.DoDelta(num);
    Health.HasHealed = true;

    ClearCard(card);
}

function EquipWeapon(card) {
    const suit = card.attr("data-suit");
    const number = card.attr("data-number");
    const weapon = $(".weapon")
    
    ClearCard(weapon, true);
    FillCard(weapon, suit, number);

    ClearEnemyLeftovers();
    ClearCard(card);
}