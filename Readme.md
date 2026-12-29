# separate_wavelengths
[![Netlify Status](https://api.netlify.com/api/v1/badges/e3207a27-55f2-4b83-9577-df90dde3dafb/deploy-status)](https://app.netlify.com/projects/separatewavelengths/deploys)

https://blog.separatewavelengths.com/


## Images

1. Pick the format by what the image is:
   - photos and scans: `.jpg`
   - screenshots: `.webp`
   - diagrams and icons: `.svg`, added by hand
2. Check for anything private: addresses, license plates, faces, serial numbers, open tabs.
3. Make the web copy from the original. This needs [ImageMagick](https://imagemagick.org) (`brew install imagemagick`).

   ```bash
   make image IN=~/Pictures/original.jpg OUT=source/_posts/<post>/1-short-name.jpg
   ```

   It limits the longest side to 1600px and removes metadata, including GPS. Always start from the original, because each pass over a web copy loses quality.
4. Add it to the post by filename: `![Fluke multimeter reading the old battery pack](1-short-name.jpg)`

**Names:** lowercase, hyphens, no spaces, numbered in the order they appear. Renaming a published image changes its URL.

**Alt text:** one short sentence that describes the image. The theme also prints it as the caption, so it has to read well on the page.

**Originals:** keep them outside this repo. Hexo publishes everything in a post's folder.

**Checks:** the build fails if a photo or screenshot is over 500 KB, or if a post shows an image that doesn't exist. Aim for under 300 KB. [scripts/images.js](scripts/images.js) runs the checks, and also adds dimensions and lazy loading.
