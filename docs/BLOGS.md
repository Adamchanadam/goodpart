# Put it in your blog

The easy way is to let your AI do it. In the folder of your blog:

```
Use the GoodPart skill from https://github.com/Adamchanadam/goodpart to turn this video into a GoodPart: PATH/TO/VIDEO.mp4
Put it in my blog post PATH/TO/POST.md.
```

By hand, every system needs the same two things: the `goodpart` folder among its static files, and a few lines in the post. `embed` does both. Write `<!--good-part-->` in the post where the film belongs, then run the line for your system. After you change the film, run it again and the post is updated.

| System | Command | The film goes to |
|---|---|---|
| Astro | `embed src/pages/post.md out --slug my-film --public public` | `public/goodpart/` |
| Hugo | `embed content/post.md out --slug my-film --public static` | `static/goodpart/` |
| Jekyll | `embed _posts/2026-01-01-post.md out --slug my-film --public .` | `goodpart/` |
| Eleventy | `embed post.md out --slug my-film --public YOUR_STATIC_FOLDER` | the folder you copy to the site root |
| Plain HTML | `embed page.html out --slug my-film` | `goodpart/` beside the page |

If the blog lives under a path such as `example.com/blog/`, add `--base /blog`.

**Hugo** removes HTML from Markdown by default. Allow it in `hugo.toml`:

```toml
[markup.goldmark.renderer]
unsafe = true
```

## WordPress

For a WordPress you host yourself, with an administrator account:

1. Upload the `goodpart` folder (it holds `good-part.js` and your film's folder) to `wp-content/uploads/`, by FTP or your host's file manager.
2. In the post, add a **Custom HTML** block with these lines:

```html
<script type="module" src="/wp-content/uploads/goodpart/good-part.js"></script>
<good-part src="/wp-content/uploads/goodpart/my-film/film.json">
  <a href="/wp-content/uploads/goodpart/my-film/full.mp4">Watch the film</a>
</good-part>
```

It takes its font, colours and corners from your theme. WordPress removes `<script>` from posts by users who are not allowed to add unfiltered HTML.

## Anything else

If you can add a folder of files and a piece of HTML that may contain a `<script>`, it works. Services that allow neither cannot run it.
