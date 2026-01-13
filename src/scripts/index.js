/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/
import { getCardList, getUserInfo, setUserInfo, updateAvatar, addNewCard, deleteCardFromServer, changeLikeCardStatus } from './components/api.js';
import { createCardElement } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { enableValidation, clearValidation } from "./components/validation.js"; // Импорт функций валидации

const formatDate = (date) =>
  date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

// Функции для создания элементов из шаблонов
const createInfoString = (term, description) => {
  const template = document.querySelector("#popup-info-definition-template");
  const infoItem = template.content.querySelector(".popup__info-item").cloneNode(true);
  
  infoItem.querySelector(".popup__info-term").textContent = term;
  infoItem.querySelector(".popup__info-description").textContent = description;
  
  return infoItem;
};

const createUserPreview = (user) => {
  const template = document.querySelector("#popup-info-user-preview-template");
  const userItem = template.content.querySelector(".popup__list-item").cloneNode(true);
  
  userItem.textContent = user.name;
  userItem.title = `${user.name} (${user.about})`;
  
  return userItem;
};

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible"
};

enableValidation(validationSettings); //включаем валидацию

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const cardInfoModalWindow = document.querySelector(".popup_type_info");
const cardInfoModalTitle = cardInfoModalWindow.querySelector(".popup__title");
const cardInfoModalInfoList = cardInfoModalWindow.querySelector(".popup__info");
const cardInfoModalText = cardInfoModalWindow.querySelector(".popup__text");
const cardInfoModalUserList = cardInfoModalWindow.querySelector(".popup__list");

let currentUserId = null;

// обработка лайков
const handleLikeIcon = (cardId, isLiked, likeButton, likeCountElement) => {
  changeLikeCardStatus(cardId, isLiked)
    .then((updatedCard) => {
      // Обновляем состояние кнопки лайка
      likeButton.classList.toggle("card__like-button_is-active");
      
      // Обновляем счетчик лайков
      if (likeCountElement) {
        likeCountElement.textContent = updatedCard.likes.length;
      }
      console.log('Лайк обновлен:', updatedCard);
    })
    .catch((err) => {
      console.log('Ошибка при изменении лайка:', err);
    });
};

const handleDeleteCard = (cardId, cardElement) => {
  const deleteButton = cardElement.querySelector('.card__control-button_type_delete');
  
  // Если есть иконка удаления
  if (deleteButton) {
    // Сохраняем оригинальное содержимое
    const originalContent = deleteButton.innerHTML;
    
    deleteButton.style.opacity = '0.5';
    deleteButton.disabled = true;
    
    deleteCardFromServer(cardId)
      .then(() => {
        cardElement.remove();
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        // Возвращаем исходное состояние кнопки
        deleteButton.style.opacity = '1';
        deleteButton.disabled = false;
        deleteButton.innerHTML = originalContent;
      });
  } else {
    // Если чужая карточка, выполняем удаление
    deleteCardFromServer(cardId)
      .then(() => {
        cardElement.remove();
      })
      .catch((err) => {
        console.log(err);
      });
  }
};

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();
  
  //кнопка отправки формы
  const submitButton = evt.target.querySelector('.popup__button');
  const originalButtonText = submitButton.textContent;
  
  submitButton.textContent = 'Сохранение...';
  
  setUserInfo({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  })
    .then((userData) => {
      profileTitle.textContent = userData.name;
      profileDescription.textContent = userData.about;
      closeModalWindow(profileFormModalWindow);
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => {
      //исходный текст кнопки
      submitButton.textContent = originalButtonText;
    });
};

const handleAvatarFromSubmit = (evt) => {
  evt.preventDefault();
  
  //кнопка отправки формы
  const submitButton = evt.target.querySelector('.popup__button');
  const originalButtonText = submitButton.textContent;
  
  submitButton.textContent = 'Сохранение...';
  
  updateAvatar(avatarInput.value)
    .then((userData) => {
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
      closeModalWindow(avatarFormModalWindow);
      avatarForm.reset();
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => {
      submitButton.textContent = originalButtonText;
    });
};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();
  
  // Получаем кнопку отправки формы
  const submitButton = evt.target.querySelector('.popup__button');
  const originalButtonText = submitButton.textContent;
  
  // Меняем текст кнопки на "Создание..."
  submitButton.textContent = 'Создание...';
  
  addNewCard({
    name: cardNameInput.value,
    link: cardLinkInput.value,
  })
    .then((cardData) => {
      placesWrap.prepend(
        createCardElement(
          cardData,
          currentUserId,
          {
            onPreviewPicture: handlePreviewPicture,
            onLikeIcon: handleLikeIcon,
            onDeleteCard: handleDeleteCard,
            onInfoClick: handleInfoClick,
          }
        )
      );
      closeModalWindow(cardFormModalWindow);
      cardForm.reset();
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => {
      // Возвращаем исходный текст кнопки
      submitButton.textContent = originalButtonText;
    });
};

// Функция для открытия модального окна со статистикой карточки
const handleInfoClick = (cardId) => {
  // Очищаем предыдущее содержимое
  cardInfoModalInfoList.innerHTML = '';
  cardInfoModalUserList.innerHTML = '';
  
  // актуальные данные с сервера
  getCardList()
    .then((cards) => {
      const cardData = cards.find(card => card._id === cardId);
      
      if (!cardData) {
        console.error('Карточка не найдена');
        return;
      }
      
      // заголовок
      cardInfoModalTitle.textContent = cardData.name;
      
      cardInfoModalInfoList.append(
        createInfoString("ID карточки:", cardData._id)
      );
      
      cardInfoModalInfoList.append(
        createInfoString(
          "Дата создания:",
          formatDate(new Date(cardData.createdAt))
        )
      );
      
      cardInfoModalInfoList.append(
        createInfoString("Автор:", cardData.owner.name)
      );
      
      cardInfoModalInfoList.append(
        createInfoString("Об авторе:", cardData.owner.about)
      );
      
      cardInfoModalInfoList.append(
        createInfoString("Группа:", cardData.owner.cohort)
      );
      
      // список лайков
      if (cardData.likes.length > 0) {
        cardInfoModalText.textContent = `Лайки (${cardData.likes.length}):`;
        
        cardData.likes.forEach(user => {
          cardInfoModalUserList.append(createUserPreview(user));
        });
      } else {
        cardInfoModalText.textContent = "Пока нет лайков";
      }
      
      openModalWindow(cardInfoModalWindow);
    })
    .catch((err) => {
      console.log('Ошибка при получении данных карточки:', err);
    });
};

// EventListeners
profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  openModalWindow(profileFormModalWindow);
  clearValidation(profileForm, validationSettings);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  openModalWindow(avatarFormModalWindow);
  clearValidation(avatarForm, validationSettings); //очищает ошибки валидации формы и делает кнопку неактивной
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  openModalWindow(cardFormModalWindow);
  clearValidation(cardForm, validationSettings);
});

//настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    
    //данные профиля
    profileTitle.textContent = userData.name;
    profileDescription.textContent = userData.about;
    profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
    
    // Сохраняем ID текущего пользователя
    currentUserId = userData._id;
    
    console.log('Данные пользователя получены:', userData);
    console.log('Карточки получены:', cards);
    console.log(`Получено ${cards.length} карточек`);
    
    // Очищаем контейнер с карточками
    placesWrap.innerHTML = '';
    
    // Отрисовываем карточки, полученные с сервера
    cards.forEach((cardData) => {
      const cardElement = createCardElement(
        cardData,
        currentUserId,
        {
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: handleLikeIcon,
          onDeleteCard: handleDeleteCard,
          onInfoClick: handleInfoClick,
        }
      );
      placesWrap.append(cardElement);
    });
  })
  .catch((err) => {
    console.log(err);
  });