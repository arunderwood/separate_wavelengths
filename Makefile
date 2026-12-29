build:
	npx hexo generate

serve:
	npx hexo server

# make image IN=photo.jpg OUT=source/_posts/<post>/1-short-name.jpg
# The extension of OUT picks the format. The colour profile is kept because dropping
# it shifts the colours of screenshots; all other metadata, including GPS, is removed.
image:
	@test -n "$(IN)" -a -n "$(OUT)" || { echo "usage: make image IN=<original> OUT=<path in source/>"; exit 1; }
	magick "$(patsubst ~/%,$(HOME)/%,$(IN))" -auto-orient -resize "1600x1600>" +profile "!icc,*" -quality 80 "$(OUT)"
	@ls -lh "$(OUT)" | awk '{print "wrote", $$5}'

.PHONY: build serve image
