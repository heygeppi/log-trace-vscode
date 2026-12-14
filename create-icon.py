from PIL import Image, ImageDraw, ImageFont
import os

# Create 128x128 icon
img = Image.new('RGBA', (128, 128), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

# Background circle
draw.ellipse([8, 8, 120, 120], fill=(30, 144, 255, 255))

# Log lines
for i, y in enumerate([35, 55, 75]):
    color = (255, 255, 255, 255) if i < 2 else (255, 100, 100, 255)
    draw.rectangle([25, y, 103, y+12], fill=color)

# Magnifying glass (search)
draw.ellipse([85, 85, 110, 110], outline=(255, 255, 255, 255), width=3)
draw.line([105, 105, 118, 118], fill=(255, 255, 255, 255), width=3)

img.save('icon.png')
print("Icon created: icon.png")
