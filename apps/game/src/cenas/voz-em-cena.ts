import { medirEscala } from '../arte/animal-fisico';
import type { AnimalVisivel } from '../arte/animal-fisico';
import type { SomDoJogo } from '../som/som-do-jogo';
import { VozDoAnimal } from '../som/voz-do-animal';

const medirAdultoMedio = (animal: AnimalVisivel): number => medirEscala({ ...animal, porte: 'médio', visual: { ...animal.visual, filhote: false } });

export const darVozAoAnimal = ({ tocar }: SomDoJogo, animal: AnimalVisivel): VozDoAnimal =>
  new VozDoAnimal(tocar, animal.especie, medirAdultoMedio(animal) / medirEscala(animal));
