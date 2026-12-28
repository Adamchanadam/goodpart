# Put it in your blog

The easy way is to let your AI do it. In the folder of your blog:

```
Use the GoodPart skill from https://github.com/Adamchanadam/goodpart to turn this video into a GoodPart: PATH/TO/VIDEO.mp4
Put it in my blog post PATH/TO/POST.md.
```

By hand, every system needs the same two things: the `goodpart` folder among its static files, and a few lines in the post. The `embed` command of [the program that makes films](GUIDE.md#make-a-film-folder-by-hand) does both. Write `<!--good-part-->` in the post where the film belongs, then run the line for your system. After you change the film, run it again and the post is updated.

| System | Command | The film goes to |
|---|---|---|
| Astro | `embed src/pages/post.md out --slug my-film --public public` | `public/goodpart/` |
| Hugo | `embed content/post.md out --slug my-film --public static` | `static/goodpart/` |
| Jekyll | `embed _posts/2026-01-01-post.md out --slug my-film --public .` | `goodpart/` |
| Eleventy | `embed post.md out --slug my-film --public YOUR_STATIC_FOLDER` | the folder you copy to the site root |
| Plain HTML | `embed page.html out --slug my-film` | `goodpart/` beside the page |

If the blog lives under a path such as `example.com/blog/`, add `--base /blog`.

## With npm

```
npm install "github:Adamchanadam/goodpart#semver:^1.0.0"
```

This installs the newest 1.x release from GitHub. Run the same line to update.

**Astro**, in an `.astro` page, with the film folder in `public/goodpart/my-film/`:

```astro
---
import GoodPart from 'goodpart/astro';
---
<GoodPart film="my-film" />
```

**Eleventy 3**, with the film folder copied to `/goodpart/my-film/`:

```js
// eleventy.config.js
import goodpart from 'goodpart/eleventy';
export default eleventyConfig => { eleventyConfig.addPlugin(goodpart); };
```

```
{% goodpart "my-film" %}
```

**Any bundler**: `import 'goodpart';`, then write `<good-part src="…/film.json">` in your HTML.

## Hugo

Hugo removes HTML from Markdown by default. Allow it in `hugo.toml`:

```toml
[markup.goldmark.renderer]
unsafe = true
```

## WordPress

For a WordPress you can add plugins to, 6.5 or newer:

1. Download [goodpart-wordpress.zip](https://github.com/Adamchanadam/goodpart/releases/latest/download/goodpart-wordpress.zip). In WordPress, open **Plugins → Add New → Upload Plugin**, choose it and activate it.
2. In your post, add the **GoodPart** block and choose your film's folder, the one that holds `film.json`.

The block uploads the film to your own site in small parts, so your host's upload limit does not matter. In the classic editor or a page builder, use `[goodpart film="my-film"]`, with the name of the folder.

## Anything else

If you can add a folder of files and a piece of HTML that may contain a `<script>`, it works. Services that allow neither cannot run it.
