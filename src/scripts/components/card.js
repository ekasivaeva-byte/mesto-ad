export const likeCard = (likeButton) => {
  likeButton.classList.toggle("card__like-button_is-active");
};

export const deleteCard = (cardElement) => {
  cardElement.remove();
};

const getTemplate = () => {
  return document
    .getElementById("card-template")
    .content.querySelector(".card")
    .cloneNode(true);
};

export const createCardElement = (
  data,
  currentUserId,
  { onPreviewPicture, onLikeIcon, onDeleteCard, onInfoClick }
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const infoButton = cardElement.querySelector(".card__control-button_type_info"); // Новая кнопка
  const cardImage = cardElement.querySelector(".card__image");
  const likeCountElement = cardElement.querySelector(".card__like-count");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;

  const isLiked = data.likes.some(like => like._id === currentUserId);

  // Устанавливаем начальное состояние лайка
  if (isLiked) {
    likeButton.classList.add("card__like-button_is-active");
  }

  // количество лайков из ответа сервера
  if (likeCountElement) {
    likeCountElement.textContent = data.likes.length;
  }

  if (data.owner._id !== currentUserId) {
    deleteButton.remove();
  }

  // обработчик кнопки информации
  if (onInfoClick) {
    infoButton.addEventListener("click", () => onInfoClick(data._id));
  }

  // обработчик лайка
  if (onLikeIcon) {
    likeButton.addEventListener("click", () => onLikeIcon(data._id, isLiked, likeButton, likeCountElement));
  }

  if (onDeleteCard && data.owner._id === currentUserId) {
    deleteButton.addEventListener("click", () => onDeleteCard(data._id, cardElement));
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => onPreviewPicture({name: data.name, link: data.link}));
  }

  return cardElement;
};