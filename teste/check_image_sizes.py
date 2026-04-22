from PIL import Image
import os
files = ['humano.png', 'parde.png', 'download.jpg']
for name in files:
    path = os.path.join(os.getcwd(), name)
    try:
        with Image.open(path) as img:
            print(name, img.size, img.mode)
    except Exception as exc:
        print('ERROR', name, exc)
