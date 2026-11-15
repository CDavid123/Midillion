// Batch 1, part B: 55 more prompts with ESTIMATED rankings for a typical international player (see prompts.ts).

import type {Prompt} from './prompt';
import {a} from './prompt';

export const PART_B: readonly Prompt[] = [
  {id: 'fastfood', text: 'Name a fast food chain.', answers: [
    a("McDonald's", 'McDonalds', 'Mc Donalds', 'Maccas'), a('KFC', 'Kentucky Fried Chicken'), a('Burger King'), a('Subway'),
    a('Pizza Hut'), a("Domino's", 'Dominos'), a('Taco Bell'), a("Wendy's", 'Wendys'), a('Five Guys'), a("Papa John's", 'Papa Johns'),
    a('Dunkin', "Dunkin' Donuts", 'Dunkin Donuts'), a('Chipotle'), a("Popeyes"), a("Nando's", 'Nandos'),
  ]},
  {id: 'carbrand', text: 'Name a car brand.', answers: [
    a('Toyota'), a('Ford'), a('BMW'), a('Mercedes-Benz', 'Mercedes', 'Mercedes Benz'), a('Volkswagen', 'VW'), a('Audi'),
    a('Honda'), a('Tesla'), a('Ferrari'), a('Fiat'), a('Renault'), a('Volvo'), a('Porsche'), a('Peugeot'), a('Lamborghini'), a('Mazda'),
  ]},
  {id: 'pasta', text: 'Name a type of pasta.', answers: [
    a('Spaghetti'), a('Penne'), a('Lasagne', 'Lasagna'), a('Fusilli'), a('Macaroni'), a('Tagliatelle'), a('Ravioli'),
    a('Farfalle', 'Bow tie pasta'), a('Linguine'), a('Fettuccine', 'Fettuccini'), a('Rigatoni'), a('Tortellini'), a('Orzo'),
    a('Cannelloni'), a('Pappardelle'),
  ]},
  {id: 'icecream', text: 'Name an ice cream flavour.', answers: [
    a('Vanilla'), a('Chocolate'), a('Strawberry'), a('Mint chocolate chip', 'Mint choc chip', 'Mint'), a('Pistachio'),
    a('Cookies and cream', 'Cookies n cream'), a('Caramel'), a('Coffee'), a('Lemon'), a('Raspberry'), a('Hazelnut'),
    a('Coconut'), a('Mango'), a('Rum raisin'), a('Bubblegum'), a('Salted caramel'),
  ]},
  {id: 'vegetable', text: 'Name a vegetable.', answers: [
    a('Carrot', 'Carrots'), a('Potato', 'Potatoes'), a('Broccoli'), a('Onion', 'Onions'), a('Cucumber'), a('Lettuce'), a('Spinach'),
    a('Cabbage'), a('Bell pepper', 'Pepper'), a('Cauliflower'), a('Zucchini', 'Courgette'), a('Pumpkin'), a('Aubergine', 'Eggplant'),
    a('Beetroot', 'Beet'), a('Celery'), a('Leek'), a('Asparagus'), a('Kale'),
  ]},
  {id: 'breakfast', text: 'Name a breakfast food.', answers: [
    a('Cereal'), a('Toast'), a('Eggs', 'Egg'), a('Pancakes', 'Pancake'), a('Bacon'), a('Oatmeal', 'Porridge', 'Oats'),
    a('Croissant'), a('Waffles', 'Waffle'), a('Yogurt', 'Yoghurt'), a('Bagel'), a('Muesli'), a('Omelette', 'Omelet'),
    a('Sausage', 'Sausages'), a('Granola'), a('Muffin'),
  ]},
  {id: 'softdrink', text: 'Name a soft drink brand.', answers: [
    a('Coca-Cola', 'Coke', 'Cola', 'Coca Cola'), a('Pepsi'), a('Fanta'), a('Sprite'), a('7 Up', '7up', 'Seven Up'), a('Dr Pepper', 'Dr. Pepper'),
    a('Mountain Dew'), a('Schweppes'), a('Irn-Bru', 'Irn Bru'), a('Mirinda'), a('Red Bull'), a('Lipton'), a('Canada Dry'),
  ]},
  {id: 'sportswear', text: 'Name a sportswear brand.', answers: [
    a('Nike'), a('Adidas'), a('Puma'), a('Reebok'), a('Under Armour'), a('New Balance'), a('Asics'), a('Converse'), a('Fila'),
    a('Umbro'), a('Skechers'), a('Vans'), a('Champion'), a('Decathlon'),
  ]},
  {id: 'socialapp', text: 'Name a social media app.', answers: [
    a('Facebook'), a('Instagram'), a('TikTok', 'Tik Tok'), a('Twitter', 'X'), a('YouTube'), a('Snapchat'), a('WhatsApp'),
    a('LinkedIn'), a('Pinterest'), a('Reddit'), a('Telegram'), a('Discord'), a('Tumblr'), a('Twitch'), a('WeChat'), a('Threads'),
  ]},
  {id: 'gamechar', text: 'Name a video game character.', answers: [
    a('Mario', 'Super Mario'), a('Sonic', 'Sonic the Hedgehog'), a('Pikachu'), a('Link'), a('Lara Croft'), a('Pac-Man', 'Pacman', 'Pac Man'),
    a('Donkey Kong'), a('Kirby'), a('Master Chief'), a('Steve'), a('Zelda'), a('Luigi'), a('Crash Bandicoot', 'Crash'), a('Kratos'), a('Geralt', 'Geralt of Rivia'),
  ]},
  {id: 'superhero', text: 'Name a superhero.', answers: [
    a('Superman'), a('Batman'), a('Spider-Man', 'Spiderman', 'Spider Man'), a('Iron Man', 'Ironman'), a('Wonder Woman'), a('Hulk', 'The Hulk'),
    a('Captain America'), a('Thor'), a('The Flash', 'Flash'), a('Black Panther'), a('Aquaman'), a('Wolverine'), a('Deadpool'),
    a('Black Widow'), a('Green Lantern'), a('Ant-Man', 'Antman', 'Ant Man'),
  ]},
  {id: 'disney', text: 'Name a Disney movie.', answers: [
    a('The Lion King', 'Lion King'), a('Frozen'), a('Aladdin'), a('Moana'), a('Beauty and the Beast'), a('Cinderella'),
    a('The Little Mermaid', 'Little Mermaid'), a('Toy Story'), a('Finding Nemo'), a('Mulan'), a('Snow White', 'Snow White and the Seven Dwarfs'),
    a('Tangled'), a('Encanto'), a('Up'), a('Coco'), a('Bambi'), a('Pocahontas'),
  ]},
  {id: 'cartoon', text: 'Name a cartoon character.', answers: [
    a('Mickey Mouse', 'Mickey'), a('Bugs Bunny'), a('Donald Duck'), a('SpongeBob', 'SpongeBob SquarePants', 'Sponge Bob'),
    a('Homer Simpson', 'Homer'), a('Scooby-Doo', 'Scooby Doo', 'Scooby'), a('Winnie the Pooh', 'Pooh'), a('Tom', 'Tom Cat'),
    a('Popeye'), a('Pink Panther'), a('Garfield'), a('Snoopy'), a('Peppa Pig', 'Peppa'), a('Tweety'), a('Goofy'), a('Fred Flintstone', 'Fred'),
  ]},
  {id: 'singer', text: 'Name a famous singer.', answers: [
    a('Michael Jackson'), a('Elvis Presley', 'Elvis'), a('Beyoncé', 'Beyonce'), a('Madonna'), a('Taylor Swift'), a('Frank Sinatra', 'Sinatra'),
    a('Adele'), a('Whitney Houston'), a('Rihanna'), a('Elton John'), a('Freddie Mercury'), a('Bob Dylan', 'Dylan'), a('Céline Dion', 'Celine Dion'),
    a('Shakira'), a('Ed Sheeran'), a('Lady Gaga'), a('Billie Eilish'), a('Bruno Mars'),
  ]},
  {id: 'rockband', text: 'Name a rock band.', answers: [
    a('The Beatles', 'Beatles'), a('Queen'), a('The Rolling Stones', 'Rolling Stones'), a('Led Zeppelin'), a('Pink Floyd'), a('AC/DC', 'ACDC', 'AC DC'),
    a('U2'), a('Nirvana'), a('Metallica'), a('Coldplay'), a("Guns N' Roses", 'Guns and Roses', 'Guns N Roses'), a('Radiohead'),
    a('Aerosmith'), a('The Who'), a('Foo Fighters'), a('Green Day'),
  ]},
  {id: 'actor', text: 'Name a famous film actor.', answers: [
    a('Tom Hanks'), a('Brad Pitt'), a('Leonardo DiCaprio', 'DiCaprio'), a('Tom Cruise'), a('Johnny Depp'), a('Robert De Niro', 'De Niro'),
    a('Will Smith'), a('Morgan Freeman'), a('Denzel Washington'), a('Meryl Streep'), a('Julia Roberts'), a('Angelina Jolie'),
    a('Marilyn Monroe'), a('Audrey Hepburn'), a('Jackie Chan'), a('Keanu Reeves'),
  ]},
  {id: 'footballer', text: 'Name a famous footballer.', answers: [
    a('Lionel Messi', 'Messi'), a('Cristiano Ronaldo', 'Ronaldo', 'CR7'), a('Pelé', 'Pele'), a('Diego Maradona', 'Maradona'), a('Neymar', 'Neymar Jr'),
    a('Zinedine Zidane', 'Zidane'), a('Ronaldinho'), a('David Beckham', 'Beckham'), a('Kylian Mbappé', 'Mbappe'), a('Johan Cruyff', 'Cruyff'),
    a('Thierry Henry'), a('Zlatan Ibrahimović', 'Zlatan', 'Ibrahimovic'), a('Gheorghe Hagi', 'Hagi'), a('Erling Haaland', 'Haaland'), a('Luka Modrić', 'Modric'),
  ]},
  {id: 'tennis', text: 'Name a famous tennis player.', answers: [
    a('Roger Federer', 'Federer'), a('Rafael Nadal', 'Nadal'), a('Novak Djokovic', 'Djokovic'), a('Serena Williams'), a('Andy Murray', 'Murray'),
    a('Pete Sampras', 'Sampras'), a('Andre Agassi', 'Agassi'), a('Venus Williams'), a('Maria Sharapova', 'Sharapova'), a('Steffi Graf'),
    a('Björn Borg', 'Bjorn Borg', 'Borg'), a('John McEnroe', 'McEnroe'), a('Martina Navratilova', 'Navratilova'), a('Carlos Alcaraz', 'Alcaraz'),
    a('Simona Halep', 'Halep'), a('Naomi Osaka', 'Osaka'),
  ]},
  {id: 'summersport', text: 'Name a summer Olympic sport.', answers: [
    a('Swimming'), a('Athletics', 'Running', 'Track and field'), a('Gymnastics'), a('Football', 'Soccer'), a('Basketball'), a('Tennis'),
    a('Cycling'), a('Boxing'), a('Rowing'), a('Judo'), a('Archery'), a('Fencing'), a('Weightlifting'), a('Diving'), a('Volleyball'),
    a('Equestrian', 'Horse riding'), a('Sailing'),
  ]},
  {id: 'wintersport', text: 'Name a winter sport.', answers: [
    a('Skiing', 'Ski'), a('Snowboarding', 'Snowboard'), a('Ice hockey', 'Hockey'), a('Figure skating', 'Ice skating'), a('Curling'),
    a('Bobsleigh', 'Bobsled', 'Bobsledding'), a('Biathlon'), a('Ski jumping'), a('Luge'), a('Speed skating'), a('Cross-country skiing', 'Cross country skiing'),
    a('Skeleton'), a('Nordic combined'), a('Freestyle skiing'),
  ]},
  {id: 'nightsky', text: 'Name something you can see in the night sky.', answers: [
    a('Moon', 'The moon'), a('Stars', 'Star'), a('Milky Way'), a('Mars'), a('Jupiter'), a('Venus'), a('Saturn'), a('Comet'),
    a('Shooting star', 'Meteor'), a('North Star', 'Polaris'), a('Orion'), a('Big Dipper', 'Plough', 'Ursa Major'), a('Aurora', 'Northern lights'),
    a('Satellite'), a('Planets', 'Planet'),
  ]},
  {id: 'seaanimal', text: 'Name a sea animal.', answers: [
    a('Dolphin'), a('Shark'), a('Whale'), a('Octopus'), a('Turtle', 'Sea turtle'), a('Jellyfish'), a('Seahorse'), a('Starfish'), a('Crab'),
    a('Stingray', 'Manta ray'), a('Seal'), a('Squid'), a('Clownfish'), a('Lobster'), a('Eel'), a('Orca', 'Killer whale'),
  ]},
  {id: 'farmanimal', text: 'Name a farm animal.', answers: [
    a('Cow'), a('Pig'), a('Chicken'), a('Sheep'), a('Horse'), a('Goat'), a('Duck'), a('Donkey'), a('Turkey'), a('Rabbit'),
    a('Goose'), a('Llama'), a('Rooster'),
  ]},
  {id: 'bird', text: 'Name a bird.', answers: [
    a('Eagle'), a('Owl'), a('Parrot'), a('Penguin'), a('Pigeon'), a('Sparrow'), a('Crow'), a('Swan'), a('Flamingo'), a('Peacock'),
    a('Hummingbird'), a('Ostrich'), a('Duck'), a('Seagull'), a('Robin'), a('Falcon'), a('Woodpecker'), a('Toucan'),
  ]},
  {id: 'insect', text: 'Name an insect.', answers: [
    a('Ant'), a('Bee'), a('Butterfly'), a('Fly'), a('Mosquito'), a('Ladybug', 'Ladybird'), a('Spider'), a('Beetle'), a('Grasshopper'),
    a('Dragonfly'), a('Wasp'), a('Cockroach'), a('Cricket'), a('Moth'), a('Caterpillar'),
  ]},
  {id: 'flower', text: 'Name a flower.', answers: [
    a('Rose'), a('Tulip'), a('Daisy'), a('Sunflower'), a('Lily'), a('Orchid'), a('Lavender'), a('Poppy'), a('Daffodil'), a('Violet'),
    a('Jasmine'), a('Carnation'), a('Lotus'), a('Marigold'), a('Peony'), a('Dandelion'),
  ]},
  {id: 'tree', text: 'Name a tree.', answers: [
    a('Oak'), a('Pine'), a('Maple'), a('Palm'), a('Birch'), a('Willow'), a('Cherry', 'Cherry blossom'), a('Apple'), a('Cedar'), a('Olive'),
    a('Elm'), a('Fir'), a('Baobab'), a('Redwood', 'Sequoia'), a('Eucalyptus'), a('Cypress'),
  ]},
  {id: 'gemstone', text: 'Name a gemstone.', answers: [
    a('Diamond'), a('Ruby'), a('Emerald'), a('Sapphire'), a('Amethyst'), a('Opal'), a('Pearl'), a('Topaz'), a('Garnet'), a('Turquoise'),
    a('Jade'), a('Aquamarine'), a('Onyx'), a('Peridot'), a('Amber'), a('Quartz'),
  ]},
  {id: 'metal', text: 'Name a metal.', answers: [
    a('Gold'), a('Silver'), a('Iron'), a('Copper'), a('Aluminium', 'Aluminum'), a('Steel'), a('Tin'), a('Lead'), a('Zinc'), a('Platinum'),
    a('Titanium'), a('Mercury'), a('Nickel'), a('Bronze'), a('Brass'), a('Uranium'),
  ]},
  {id: 'genre', text: 'Name a music genre.', answers: [
    a('Pop'), a('Rock'), a('Jazz'), a('Hip hop', 'Rap', 'Hiphop'), a('Classical'), a('Blues'), a('Country'), a('Reggae'),
    a('Electronic', 'EDM', 'Techno'), a('Metal', 'Heavy metal'), a('Folk'), a('Soul'), a('R&B', 'RnB', 'Rhythm and blues'), a('Punk'),
    a('Disco'), a('Funk'), a('Salsa'),
  ]},
  {id: 'dance', text: 'Name a dance style.', answers: [
    a('Salsa'), a('Ballet'), a('Tango'), a('Waltz'), a('Hip hop'), a('Breakdance', 'Breakdancing', 'Breaking'), a('Flamenco'), a('Samba'),
    a('Swing'), a('Ballroom'), a('Tap', 'Tap dance'), a('Contemporary'), a('Belly dance', 'Bellydance'), a('Polka'), a('Line dancing', 'Line dance'), a('Bachata'),
  ]},
  {id: 'europelang', text: 'Name a language spoken in Europe.', answers: [
    a('English'), a('French'), a('German'), a('Spanish'), a('Italian'), a('Portuguese'), a('Russian'), a('Dutch'), a('Polish'), a('Greek'),
    a('Swedish'), a('Romanian'), a('Danish'), a('Norwegian'), a('Finnish'), a('Czech'), a('Hungarian'), a('Ukrainian'),
  ]},
  {id: 'currency', text: 'Name a currency.', answers: [
    a('Dollar', 'US dollar', 'USD'), a('Euro', 'EUR'), a('Pound', 'British pound', 'Sterling', 'GBP'), a('Yen', 'JPY'), a('Yuan', 'Renminbi', 'RMB'),
    a('Rupee', 'INR'), a('Swiss franc', 'Franc'), a('Ruble', 'Rouble'), a('Peso'), a('Won'), a('Krona', 'Krone'), a('Real'), a('Lira'),
    a('Dinar'), a('Rand'), a('Dirham'),
  ]},
  {id: 'river', text: 'Name a famous river.', answers: [
    a('Nile'), a('Amazon'), a('Thames'), a('Danube'), a('Mississippi'), a('Yangtze'), a('Rhine'), a('Ganges'), a('Seine'), a('Volga'),
    a('Congo'), a('Tiber'), a('Mekong'), a('Colorado'), a('Euphrates'), a('Rhone', 'Rhône'),
  ]},
  {id: 'island', text: 'Name an island.', answers: [
    a('Hawaii'), a('Madagascar'), a('Greenland'), a('Iceland'), a('Cuba'), a('Sicily'), a('Ireland'), a('Bali'), a('Tasmania'), a('Jamaica'),
    a('Crete'), a('Sardinia'), a('Borneo'), a('Manhattan'), a('Mauritius'), a('Maldives'),
  ]},
  {id: 'desert', text: 'Name a desert.', answers: [
    a('Sahara'), a('Gobi'), a('Kalahari'), a('Mojave'), a('Atacama'), a('Arabian Desert', 'Arabian'), a('Namib'), a('Thar'), a('Negev'),
    a('Sonoran'), a('Patagonian'), a('Antarctic', 'Antarctica'),
  ]},
  {id: 'landmark', text: 'Name a famous landmark.', answers: [
    a('Eiffel Tower', 'Eiffel'), a('Big Ben'), a('Statue of Liberty'), a('Colosseum', 'Coliseum'), a('Taj Mahal'), a('Great Wall of China', 'Great Wall'),
    a('Pyramids', 'Pyramids of Giza', 'Giza', 'Great Pyramid'), a('Sydney Opera House', 'Opera House'), a('Leaning Tower of Pisa', 'Tower of Pisa', 'Pisa'),
    a('Machu Picchu'), a('Christ the Redeemer'), a('Stonehenge'), a('Burj Khalifa'), a('Acropolis'), a('Petra'), a('Brandenburg Gate'),
    a('Sagrada Familia'), a('Angkor Wat'),
  ]},
  {id: 'asiacity', text: 'Name a city in Asia.', answers: [
    a('Tokyo'), a('Beijing', 'Peking'), a('Shanghai'), a('Bangkok'), a('Singapore'), a('Hong Kong'), a('Seoul'), a('Mumbai', 'Bombay'),
    a('Delhi', 'New Delhi'), a('Dubai'), a('Istanbul'), a('Jakarta'), a('Manila'), a('Hanoi'), a('Kuala Lumpur'), a('Osaka'), a('Kyoto'), a('Taipei'),
  ]},
  {id: 'usstate', text: 'Name a US state.', answers: [
    a('California'), a('Texas'), a('Florida'), a('New York'), a('Hawaii'), a('Alaska'), a('Nevada'), a('Arizona'), a('Illinois'),
    a('Washington'), a('Colorado'), a('Ohio'), a('Georgia'), a('Oregon'), a('Montana'), a('Vermont'),
  ]},
  {id: 'europecountry', text: 'Name a country in Europe.', answers: [
    a('France'), a('Germany'), a('Italy'), a('Spain'), a('United Kingdom', 'UK', 'Britain', 'England'), a('Portugal'), a('Netherlands', 'Holland'),
    a('Switzerland'), a('Sweden'), a('Poland'), a('Greece'), a('Norway'), a('Ireland'), a('Austria'), a('Belgium'), a('Romania'), a('Denmark'), a('Finland'),
  ]},
  {id: 'africacountry', text: 'Name a country in Africa.', answers: [
    a('Egypt'), a('South Africa'), a('Nigeria'), a('Kenya'), a('Morocco'), a('Ethiopia'), a('Ghana'), a('Tanzania'), a('Algeria'), a('Tunisia'),
    a('Uganda'), a('Senegal'), a('Zimbabwe'), a('Namibia'), a('Madagascar'), a('Botswana'),
  ]},
  {id: 'airline', text: 'Name an airline.', answers: [
    a('Emirates'), a('Lufthansa'), a('British Airways'), a('Air France'), a('Delta', 'Delta Air Lines'), a('American Airlines'), a('United', 'United Airlines'),
    a('Qatar Airways', 'Qatar'), a('Ryanair'), a('KLM'), a('Singapore Airlines'), a('Turkish Airlines'), a('easyJet', 'Easyjet'), a('Qantas'),
    a('Southwest', 'Southwest Airlines'), a('Etihad'),
  ]},
  {id: 'techcompany', text: 'Name a technology company.', answers: [
    a('Apple'), a('Google'), a('Microsoft'), a('Amazon'), a('Samsung'), a('Meta', 'Facebook'), a('Intel'), a('IBM'), a('Sony'), a('Nokia'),
    a('Huawei'), a('Oracle'), a('Nvidia'), a('Netflix'), a('Adobe'),
  ]},
  {id: 'proglang', text: 'Name a programming language.', answers: [
    a('Python'), a('Java'), a('JavaScript', 'JS'), a('PHP'), a('Ruby'), a('Swift'), a('Go', 'Golang'), a('Rust'), a('Kotlin'), a('TypeScript'),
    a('Perl'), a('Scratch'), a('Haskell'), a('Lua'), a('Dart'), a('Scala'),
  ]},
  {id: 'clothing', text: 'Name an item of clothing.', answers: [
    a('T-shirt', 'Tshirt', 'Tee', 'T shirt'), a('Jeans'), a('Dress'), a('Shirt'), a('Jacket'), a('Skirt'), a('Trousers', 'Pants'), a('Shorts'),
    a('Sweater', 'Jumper'), a('Hoodie'), a('Coat'), a('Socks', 'Sock'), a('Suit'), a('Scarf'), a('Gloves'), a('Bikini'),
  ]},
  {id: 'headwear', text: 'Name a type of hat.', answers: [
    a('Cap', 'Baseball cap'), a('Beanie'), a('Fedora'), a('Top hat'), a('Beret'), a('Sombrero'), a('Cowboy hat'), a('Bowler hat', 'Bowler'),
    a('Helmet'), a('Turban'), a('Fez'), a('Crown'), a('Panama hat', 'Panama'), a('Bucket hat'), a('Straw hat'), a('Visor'),
  ]},
  {id: 'kitchen', text: 'Name a kitchen utensil.', answers: [
    a('Fork'), a('Knife'), a('Spoon'), a('Frying pan', 'Pan'), a('Pot'), a('Spatula'), a('Whisk'), a('Ladle'), a('Grater'), a('Peeler'),
    a('Colander', 'Strainer'), a('Rolling pin'), a('Tongs'), a('Blender'), a('Toaster'), a('Kettle'),
  ]},
  {id: 'furniture', text: 'Name a piece of furniture.', answers: [
    a('Chair'), a('Table'), a('Bed'), a('Sofa', 'Couch'), a('Wardrobe', 'Closet'), a('Desk'), a('Shelf', 'Bookshelf'), a('Armchair'), a('Stool'),
    a('Dresser'), a('Bench'), a('Cabinet'), a('Bookcase'), a('Nightstand', 'Bedside table'), a('Ottoman'), a('Rocking chair'),
  ]},
  {id: 'subject', text: 'Name a school subject.', answers: [
    a('Maths', 'Math', 'Mathematics'), a('English'), a('History'), a('Science'), a('Geography'), a('Physics'), a('Chemistry'), a('Biology'),
    a('Art'), a('Music'), a('Physical education', 'PE', 'Gym'), a('Literature'), a('Computer science', 'ICT', 'IT'), a('Philosophy'), a('Economics'),
  ]},
  {id: 'job', text: 'Name a job.', answers: [
    a('Doctor'), a('Teacher'), a('Engineer'), a('Nurse'), a('Lawyer'), a('Police officer', 'Policeman', 'Police'), a('Firefighter', 'Fireman'),
    a('Chef', 'Cook'), a('Pilot'), a('Farmer'), a('Dentist'), a('Architect'), a('Plumber'), a('Electrician'), a('Journalist'), a('Scientist'),
    a('Accountant'), a('Mechanic'),
  ]},
  {id: 'weather', text: 'Name a type of weather.', answers: [
    a('Rain'), a('Snow'), a('Thunderstorm', 'Thunder', 'Storm'), a('Wind'), a('Fog'), a('Hail'), a('Tornado'), a('Hurricane'), a('Rainbow'),
    a('Drought'), a('Frost'), a('Heatwave', 'Heat wave'), a('Blizzard'), a('Lightning'), a('Sleet'), a('Monsoon'),
  ]},
  {id: 'mythical', text: 'Name a mythical creature.', answers: [
    a('Dragon'), a('Unicorn'), a('Mermaid'), a('Vampire'), a('Werewolf'), a('Phoenix'), a('Centaur'), a('Troll'), a('Fairy'), a('Minotaur'),
    a('Griffin', 'Gryphon'), a('Cyclops'), a('Giant'), a('Elf'), a('Goblin'), a('Ghost'),
  ]},
  {id: 'greekgod', text: 'Name a Greek god or goddess.', answers: [
    a('Zeus'), a('Poseidon'), a('Athena'), a('Apollo'), a('Hades'), a('Aphrodite'), a('Ares'), a('Hermes'), a('Artemis'), a('Hera'),
    a('Dionysus'), a('Demeter'), a('Hephaestus'), a('Persephone'), a('Eros'),
  ]},
  {id: 'cardgame', text: 'Name a card game.', answers: [
    a('Poker'), a('Blackjack'), a('Solitaire', 'Patience'), a('Bridge'), a('Uno'), a('Rummy'), a('Hearts'), a('Snap'), a('Go Fish'),
    a("Texas Hold'em", 'Texas Holdem', "Hold'em"), a('Whist'), a('Spades'), a('Baccarat'), a('Old Maid'), a('Crazy Eights'), a('Cribbage'),
  ]},
  {id: 'cheese', text: 'Name a type of cheese.', answers: [
    a('Cheddar'), a('Mozzarella'), a('Parmesan', 'Parmigiano'), a('Brie'), a('Camembert'), a('Gouda'), a('Feta'), a('Swiss', 'Emmental'),
    a('Roquefort'), a('Edam'), a('Gruyère', 'Gruyere'), a('Halloumi'), a('Ricotta'), a('Cream cheese'), a('Mascarpone'), a('Gorgonzola', 'Blue cheese'),
  ]},
];
