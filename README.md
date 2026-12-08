# Updating the blog

In `index.html`, change `<body data-blog="on">` to `<body data-blog="off">` to hide the homepage carousel and its navigation link. Change it back to `on` to show both again. This takes effect as soon as you save and reload. Published articles remain accessible by direct link.

1. Add or edit a Markdown file in `posts/`. Use a filename like `2026-12-08-my-post.md` and start the file with `# My post`. The date in the filename controls the display date and sort order.
2. Install the Markdown dependency once with `python3 -m pip install -r requirements.txt` in your Python environment.
3. Run `python3 build_blog.py` from the website folder. It updates the individual post pages and the homepage carousel. Each tile uses the first paragraph of its post as the preview.
4. Publish the updated `index.html` and `blog/` folder with the rest of the site. The generated pages work on static hosting.

To remove a post, delete its Markdown file and run the build again. Keep the filename when editing a published post so its link stays the same.
