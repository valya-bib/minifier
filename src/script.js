const photoWindow = document.querySelector("dialog");
const largePhoto = photoWindow.querySelector("img");

photoWindow.onclick = function () {
    photoWindow.close();
};

function setupGallery(card) {
    const photos = card.querySelectorAll("img");
    const openButton = card.querySelector(".open-photo");
    let current = 0;

    openButton.onclick = function () {
        largePhoto.src = photos[current].src;
        largePhoto.alt = photos[current].alt;
        photoWindow.showModal();
    };

    if (photos.length === 1) {
        return;
    }

    function changePhoto(step) {
        photos[current].hidden = true;
        current = current + step;

        if (current === photos.length) {
            current = 0;
        }
        if (current < 0) {
            current = photos.length - 1;
        }

        photos[current].hidden = false;
        card.querySelector("output").textContent = "0" + (current + 1) + " / 0" + photos.length;
    }

    card.querySelector(".next").onclick = function () {
        changePhoto(1);
    };
    card.querySelector(".previous").onclick = function () {
        changePhoto(-1);
    };

    let startX;
    let startY;
    openButton.ontouchstart = function (event) {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
    };

    openButton.ontouchend = function (event) {
        const distanceX = event.changedTouches[0].clientX - startX;
        const distanceY = event.changedTouches[0].clientY - startY;
        if (Math.abs(distanceX) < 40 || Math.abs(distanceX) <= Math.abs(distanceY)) {
            return;
        }
        event.preventDefault();
        if (distanceX < 0) {
            changePhoto(1);
        } else {
            changePhoto(-1);
        }
    };
}

const cards = document.querySelectorAll(".product");
for (const card of cards) {
    setupGallery(card);
}

const orderLinks = document.querySelectorAll(".choose-item");
for (const link of orderLinks) {
    link.onclick = function () {
        message.textContent = "";
        const itemId = link.dataset.item;
        document.getElementById(itemId).checked = true;
    };
}

const form = document.querySelector("form");
const message = document.getElementById("form-message");

form.onsubmit = function (event) {
    event.preventDefault();
    const data = new FormData(form);
    const contact = data.get("contact").trim();

    if (!data.get("name").trim() || !data.get("idea").trim()) {
        message.textContent = "Укажи имя и опиши идею.";
        return;
    }

    const telegram = contact.startsWith("@") && contact.length > 1;
    const email = contact.indexOf("@") > 0 && contact.includes(".");
    if ((!telegram && !email) || contact.includes(" ")) {
        message.textContent = "Введи @username или электронную почту.";
        return;
    }

    form.reset();
    message.textContent = "Форма заполнена верно. Это учебная демонстрация, заявка не отправлена.";
};

form.oninput = function () {
    message.textContent = "";
};
