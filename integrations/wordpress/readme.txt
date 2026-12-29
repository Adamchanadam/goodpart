=== GoodPart ===
Contributors: adamchanadam
Tags: video, player, block, gallery, ai
Requires at least: 6.5
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.4.2
License: MIT
License URI: https://opensource.org/license/mit

An AI watches the whole film and sets out its best moments. Add the film to a post with one block.

== Description ==

**Start at the good part.** A normal player shows a cover and a length. GoodPart shows what happens in the film: a wall of moving scenes, a door for each topic, and a player that starts at the moment your reader picks.

[Try the live demo](https://adamchanadam.github.io/goodpart/?lang=en)

* One block. No code, no FTP.
* Large films upload on any host, because they are sent in small parts.
* Fonts, colours, corners and dark mode follow your theme. Choose how many scenes to show, or one of three looks.
* Works on phones, with a mouse and with a keyboard. Buttons in eight languages.
* Films stay on your own site. No account, no tracking. Your readers' browsers talk to no other server.

= How it works =

1. On your computer, ask an AI coding tool (Claude Code, Codex, Antigravity, Gemini CLI or Cursor): "Install GoodPart from https://github.com/Adamchanadam/goodpart and make one from my video. Ask me for the video." It makes a folder.
2. In your post, add the GoodPart block and choose that folder.

In the classic editor or a page builder, use `[goodpart film="my-film"]`, where `my-film` is the name of the folder. You can add `panels="6"` (from 1) and `theme="cinema"`.

== Installation ==

1. In WordPress, open Plugins, Add New, Upload Plugin, and choose the ZIP file.
2. Activate it. The GoodPart block is now in the editor, under Media.

== Frequently Asked Questions ==

= Can I use a video that is already on my site, or a YouTube link? =

No. The AI needs the video file on your computer to make the film folder.

= How do I get new versions? =

They appear under Dashboard, Updates, like any other plugin, and you can turn on automatic updates. When WordPress looks for updates, the plugin asks GitHub for its newest version number. That question does not carry your site's address. If you have version 1.1.1 or older, upload the new ZIP once and choose to replace the old one.

= Who can add a film? =

Anyone who can upload media. Replacing or deleting a film needs an editor, because other posts may use it.

= What happens to my films if I remove the plugin? =

They stay in `wp-content/uploads/goodpart/`. Posts show nothing in their place until the plugin is back.

== Changelog ==

= 1.4.2 =
* No change to the plugin. In step with GoodPart 1.4.2.

= 1.4.1 =
* No change to the plugin. In step with GoodPart 1.4.1, which mends the program that makes films.

= 1.4.0 =
* When readers turn from one door to the next, the old title leaves with its door. It used to jump to the bottom of the screen.

= 1.3.0 =
* Show one, two or three scenes. With one, it looks and plays like an ordinary video player, and readers can still browse the whole film.

= 1.2.0 =
* Choose the number of scenes and the look in the block's settings.
* New versions now appear on the Updates page.

= 1.1.1 =
* The question on the wall now shows the time it plays from.

= 1.1.0 =
* First version for WordPress.
