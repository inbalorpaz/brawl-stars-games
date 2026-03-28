const photoBasePath = "../../assets/photos/";

function photoPath(fileName) {
  return `${photoBasePath}${fileName}`;
}

window.PLAYROOM_PHOTOS = [
  { id: "colt", title: "Colt", src: photoPath("Colt.png"), gameSrc: photoPath("Colt.png") },
  { id: "leon", title: "Leon", src: photoPath("Leon.png"), gameSrc: photoPath("Leon.png") },
  { id: "spike", title: "Spike", src: photoPath("Spike.png"), gameSrc: photoPath("Spike.png") },
  { id: "edgar", title: "Edgar", src: photoPath("Edgar.jpg"), gameSrc: photoPath("Edgar.jpg") },
  { id: "nita", title: "Nita", src: photoPath("Nita.jpg"), gameSrc: photoPath("Nita.jpg") },
  { id: "rico", title: "Rico", src: photoPath("Rico.jpg"), gameSrc: photoPath("Rico.jpg") },
  { id: "draco", title: "Draco", src: photoPath("Draco.jpeg"), gameSrc: photoPath("Draco.jpeg") },
  { id: "penny", title: "Penny", src: photoPath("Penny.webp"), gameSrc: photoPath("Penny.webp") },
  { id: "lola", title: "Lola", src: photoPath("Lola.webp"), gameSrc: photoPath("Lola.webp") },
  { id: "melodie", title: "Melodie", src: photoPath("Melodie.webp"), gameSrc: photoPath("Melodie.webp") },
  { id: "morties", title: "Morties", src: photoPath("Morties.jpg"), gameSrc: photoPath("Morties.jpg") },
  { id: "el-primo-baby-shark", title: "Baby Shark El Primo", src: photoPath("Baby Shark El Primo.webp"), gameSrc: photoPath("Baby Shark El Primo.webp") },
  { id: "burger-king", title: "Burger King", src: photoPath("Burger King.webp"), gameSrc: photoPath("Burger King.webp") },
  { id: "najia", title: "Najia", src: photoPath("Najia.avif"), gameSrc: photoPath("Najia.avif") },
  { id: "sirius", title: "Sirius", src: photoPath("Sirius.jpeg"), gameSrc: photoPath("Sirius.jpeg") },
];
