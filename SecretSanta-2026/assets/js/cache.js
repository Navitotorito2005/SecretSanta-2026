const Cache = {
    Greeting : localStorage.getItem("ss2026-greeting"),
    Easy : localStorage.getItem("ss2026-easy"),
    Skin : localStorage.getItem("ss2026-skin")
}

if (!Cache.Greeting) {
    DoGreetingAnimation("pre");
}

if (Cache.Easy == "true") {
    $(".easy-mode").prop("checked", true);
    $(".health-number").text("50/50");
    Health.CurrentHealth = 50;
    Health.MaxHealth = 50;
}

if (Cache.Skin == "true") {
    $("html").attr("data-skin", true);
}