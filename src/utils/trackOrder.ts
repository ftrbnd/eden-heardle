// official track order (from Apple's catalog), using the song names stored in the database
export const TRACK_ORDER: Record<string, string[]> = {
  'no future': ['good morning', 'in', 'hertz', 'static', 'projector', 'love, death, distraction', 'how to sleep', 'calm down', 'just saying', 'fomo', 'so far so good', 'isohel', '????', 'tides', 'rushing', '$treams', '2020', 'out', 'untitled'],
  'Dark': ['Still', 'Zzz', 'TEAM', 'Paris, Teargas', 'Ghost in the Shell', 'True', '5ever', 'Light Sleeper', '(Cold Water freestyle)', 'gggiiiiirrrrlllll', 'At Once', 'Pocket (montreal)', 'Quantuuuum'],
  'End Credits': ['02:09', 'End Credits', 'Gravity', 'Nocturne', 'Interlude', 'Wake Up', 'catch me if you can'],
  'ICYMI': ['A Call', 'Balling', 'Sci-Fi', 'Modern Warfare', 'Waiting Room', 'Closer 2', 'PS1', 'Call Me Back', 'Duvidha', 'Elsewhere', 'Reaching 2'],
  'about time': ['about time', 'stutter'],
  'all you need is love': ['all you need is love', 'nowhere else'],
  'i think you think too much of me': ['sex', 'drugs', 'and', 'rock + roll', 'Fumes (feat. gnash)', 'XO', 'Circles'],
  '(2019)(2022)': ['cant', 'The Love U Need'],
  'vertigo': ['wrong', 'take care', 'start//end', 'wings', 'icarus', 'lost//found', 'crash', 'gold', 'forever//over', 'float', 'wonder', 'love; not wrong (brave)', 'falling in reverse']
};

// official album covers; the covers stored per song are often track artwork instead
export const ALBUM_ART: Record<string, string> = {
  'End Credits': 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/82/7e/fa/827efa70-b6df-15a2-50c9-982cc021772b/859715420463_cover.jpg/600x600bb.jpg',
  'i think you think too much of me': 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/d4/73/ee/d473ee18-7a88-75e6-1e4e-c74fd1d63d7f/16UMGIM34429.rgb.jpg/600x600bb.jpg',
  'vertigo': 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/bf/16/30/bf163042-d1c6-dde7-f7dc-cff2fb5bc765/17UM1IM28269.rgb.jpg/600x600bb.jpg',
  'no future': 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/8d/4b/98/8d4b98e4-0855-553d-7c20-3d643341662b/19UMGIM92010.rgb.jpg/600x600bb.jpg',
  'ICYMI': 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/64/74/01/64740182-ac3b-6bdc-8019-a01b25e3d3f1/7316470914925.jpg/600x600bb.jpg',
  'Dark': 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/32/3a/55/323a5584-c57a-36cb-07a3-bfff99812f94/199350563980.jpg/600x600bb.jpg'
};
