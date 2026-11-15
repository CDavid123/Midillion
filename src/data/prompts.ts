// The prompts and their ESTIMATED answer rankings, written by Claude for a typical international player, not
// collected from players. Rank 1 is the answer most people give first; the middle of the list is the target.
// Each answer lists the spellings and short forms a player might type. The game always says "estimated".
// This is the first 15 prompts of batch 1; the other 55 are in promptsB.ts and the deal is in prompts.ts's bottom.

import type {Prompt} from './prompt';
import {a} from './prompt';

export const PART_A: readonly Prompt[] = [
  {id: 'scientist', text: 'Name a famous scientist.', answers: [
    a('Albert Einstein', 'Einstein'), a('Isaac Newton', 'Newton'), a('Marie Curie', 'Curie', 'Marie Sklodowska Curie'),
    a('Charles Darwin', 'Darwin'), a('Stephen Hawking', 'Hawking'), a('Galileo Galilei', 'Galileo'),
    a('Nikola Tesla', 'Tesla'), a('Louis Pasteur', 'Pasteur'), a('Thomas Edison', 'Edison'),
    a('Carl Sagan', 'Sagan'), a('Alexander Fleming', 'Fleming'), a('Richard Feynman', 'Feynman'),
    a('Ada Lovelace', 'Lovelace'), a('Max Planck', 'Planck'),
  ]},
  {id: 'arctic', text: 'Name an animal that lives in the Arctic.', answers: [
    a('Polar bear', 'Polar bears', 'Ice bear'), a('Arctic fox', 'Polar fox'), a('Walrus'), a('Narwhal'),
    a('Reindeer', 'Caribou'), a('Snowy owl'), a('Arctic hare', 'Polar hare'), a('Beluga whale', 'Beluga'),
    a('Seal', 'Harp seal', 'Ringed seal'), a('Musk ox', 'Muskox'), a('Arctic tern'), a('Lemming'),
    a('Greenland shark'), a('Puffin'),
  ]},
  {id: 'fruit', text: 'Name a fruit.', answers: [
    a('Apple'), a('Banana'), a('Orange'), a('Strawberry'), a('Grape', 'Grapes'), a('Mango'), a('Pineapple'),
    a('Watermelon'), a('Peach'), a('Pear'), a('Cherry'), a('Kiwi', 'Kiwifruit'), a('Pomegranate'), a('Papaya'),
    a('Lychee', 'Litchi'), a('Dragon fruit', 'Pitaya'),
  ]},
  {id: 'painter', text: 'Name a famous painter.', answers: [
    a('Leonardo da Vinci', 'Da Vinci', 'Leonardo', 'Davinci'), a('Pablo Picasso', 'Picasso'), a('Vincent van Gogh', 'Van Gogh', 'Vangogh'),
    a('Claude Monet', 'Monet'), a('Michelangelo'), a('Salvador Dali', 'Dali'), a('Rembrandt', 'Rembrandt van Rijn'),
    a('Frida Kahlo', 'Kahlo'), a('Andy Warhol', 'Warhol'), a('Edvard Munch', 'Munch'), a('Gustav Klimt', 'Klimt'),
    a('Johannes Vermeer', 'Vermeer'), a('Henri Matisse', 'Matisse'), a('Jackson Pollock', 'Pollock'),
  ]},
  {id: 'instrument', text: 'Name a musical instrument.', answers: [
    a('Guitar'), a('Piano'), a('Violin', 'Fiddle'), a('Drums', 'Drum', 'Drum kit'), a('Flute'), a('Trumpet'),
    a('Saxophone', 'Sax'), a('Cello'), a('Harp'), a('Clarinet'), a('Accordion'), a('Banjo'), a('Ukulele'),
    a('Oboe'), a('Sitar'), a('Bagpipes', 'Bagpipe'),
  ]},
  {id: 'capital', text: 'Name the capital city of a country.', answers: [
    a('Paris'), a('London'), a('Tokyo'), a('Washington', 'Washington DC', 'Washington D.C.'), a('Rome'), a('Berlin'),
    a('Madrid'), a('Moscow'), a('Beijing', 'Peking'), a('Cairo'), a('Canberra'), a('Ottawa'), a('Nairobi'),
    a('Lima'), a('Oslo'), a('Lisbon'), a('Helsinki'), a('Ulaanbaatar', 'Ulan Bator'),
  ]},
  {id: 'boardgame', text: 'Name a board game.', answers: [
    a('Chess'), a('Monopoly'), a('Scrabble'), a('Risk'), a('Cluedo', 'Clue'), a('Checkers', 'Draughts'),
    a('Catan', 'Settlers of Catan'), a('Backgammon'), a('Trivial Pursuit'), a('Battleship', 'Battleships'),
    a('Ludo'), a('Jenga'), a('Go', 'Weiqi', 'Baduk'), a('Carcassonne'), a('Mastermind'),
  ]},
  {id: 'dinosaur', text: 'Name a dinosaur.', answers: [
    a('Tyrannosaurus rex', 'T rex', 'Trex', 'T. rex', 'Tyrannosaurus'), a('Velociraptor', 'Raptor'), a('Triceratops'),
    a('Stegosaurus'), a('Brachiosaurus'), a('Diplodocus'), a('Spinosaurus'), a('Ankylosaurus'), a('Allosaurus'),
    a('Iguanodon'), a('Parasaurolophus'), a('Pachycephalosaurus'), a('Compsognathus'), a('Carnotaurus'),
  ]},
  {id: 'mountain', text: 'Name a famous mountain.', answers: [
    a('Mount Everest', 'Everest'), a('Kilimanjaro', 'Mount Kilimanjaro'), a('Mont Blanc'), a('K2'), a('Matterhorn'),
    a('Mount Fuji', 'Fuji'), a('Denali', 'Mount McKinley'), a('Mount Olympus', 'Olympus'), a('Aconcagua'),
    a('Elbrus', 'Mount Elbrus'), a('Table Mountain'), a('Mount Ararat', 'Ararat'), a('Annapurna'), a('Eiger'),
  ]},
  {id: 'spice', text: 'Name a spice.', answers: [
    a('Pepper', 'Black pepper'), a('Cinnamon'), a('Paprika'), a('Cumin'), a('Turmeric'), a('Ginger'), a('Nutmeg'),
    a('Cloves', 'Clove'), a('Saffron'), a('Vanilla'), a('Cardamom'), a('Chili', 'Chilli', 'Chili powder'),
    a('Coriander'), a('Star anise'), a('Sumac'), a('Fenugreek'),
  ]},
  {id: 'ballsport', text: 'Name a sport played with a ball.', answers: [
    a('Football', 'Soccer'), a('Basketball'), a('Tennis'), a('Baseball'), a('Volleyball'), a('Golf'), a('Rugby'),
    a('Cricket'), a('Handball'), a('Table tennis', 'Ping pong'), a('Water polo'), a('Squash'), a('Bowling'),
    a('Petanque', 'Boules'), a('Lacrosse'),
  ]},
  {id: 'inventor', text: 'Name a famous inventor.', answers: [
    a('Thomas Edison', 'Edison'), a('Nikola Tesla', 'Tesla'), a('Alexander Graham Bell', 'Bell', 'Graham Bell'),
    a('Leonardo da Vinci', 'Da Vinci', 'Leonardo'), a('Johannes Gutenberg', 'Gutenberg'), a('Wright brothers', 'Orville Wright', 'Wilbur Wright', 'The Wright brothers'),
    a('James Watt', 'Watt'), a('Guglielmo Marconi', 'Marconi'), a('Benjamin Franklin', 'Franklin'),
    a('Archimedes'), a('Samuel Morse', 'Morse'), a('Karl Benz', 'Benz'), a('Henry Ford', 'Ford'), a('Tim Berners-Lee', 'Berners Lee'),
  ]},
  {id: 'bridge', text: 'Name a famous bridge.', answers: [
    a('Golden Gate Bridge', 'Golden Gate'), a('Brooklyn Bridge', 'Brooklyn'), a('Tower Bridge'),
    a('Sydney Harbour Bridge', 'Sydney Bridge'), a('Rialto Bridge', 'Rialto'), a('Ponte Vecchio'),
    a('Charles Bridge', 'Karluv most'), a('Millau Viaduct', 'Millau Bridge'), a('Bridge of Sighs'),
    a('London Bridge'), a('Akashi Kaikyo Bridge', 'Akashi Kaikyo'), a('Oresund Bridge', 'Øresund Bridge'),
  ]},
  {id: 'dog', text: 'Name a dog breed.', answers: [
    a('Labrador', 'Labrador Retriever', 'Lab'), a('German Shepherd', 'Alsatian'), a('Golden Retriever'),
    a('Bulldog', 'English Bulldog'), a('Poodle'), a('Chihuahua'), a('Beagle'), a('Husky', 'Siberian Husky'),
    a('Dachshund', 'Sausage dog'), a('Corgi', 'Welsh Corgi'), a('Pug'), a('Rottweiler'), a('Border Collie'),
    a('Dalmatian'), a('Shiba Inu', 'Shiba'),
  ]},
  {id: 'sea', text: 'Name a sea.', answers: [
    a('Mediterranean Sea', 'Mediterranean'), a('Caribbean Sea', 'Caribbean'), a('Red Sea'), a('Black Sea'),
    a('North Sea'), a('Baltic Sea', 'Baltic'), a('Dead Sea'), a('Caspian Sea', 'Caspian'), a('South China Sea'),
    a('Arabian Sea'), a('Sargasso Sea', 'Sargasso'), a('Coral Sea'), a('Adriatic Sea', 'Adriatic'),
    a('Aegean Sea', 'Aegean'),
  ]},
];

import {PART_B} from './promptsB';
import {withTails} from './tails';

/** Batch 1: 70 prompts, the first ten days of seven. New batches go in their own files, 70 at a time. */
export const BATCH_1: readonly Prompt[] = withTails([...PART_A, ...PART_B]);

export const PROMPTS = BATCH_1;
