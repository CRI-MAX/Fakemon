from diffusers import StableDiffusionPipeline
import torch

def predict(prompt: str) -> str:
    pipe = StableDiffusionPipeline.from_pretrained("runwayml/stable-diffusion-v1-5")
    pipe = pipe.to("cuda" if torch.cuda.is_available() else "cpu")
    image = pipe(prompt).images[0]
    image.save("output.png")
    return "output.png"