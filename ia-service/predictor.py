
import json
from pathlib import Path
from io import BytesIO

import numpy as np
import onnxruntime as ort
from PIL import Image


BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"

MODEL_PATH = MODEL_DIR / "plant_disease.onnx"
CLASSES_PATH = MODEL_DIR / "class_names_v2.json"

# Load class names
with open(CLASSES_PATH, "r", encoding="utf-8") as file:
    class_data = json.load(file)

CLASS_NAMES = [
    class_data[str(i)] for i in range(len(class_data))
]

# Load ONNX model once
if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"ONNX model not found: {MODEL_PATH}"
    )

session = ort.InferenceSession(
    str(MODEL_PATH),
    providers=["CPUExecutionProvider"]
)

input_info = session.get_inputs()[0]
input_name = input_info.name

output_info = session.get_outputs()[0]
output_name = output_info.name


def predict_image(image_bytes: bytes):

    # Read image
    image = Image.open(BytesIO(image_bytes))
    image = image.convert("RGB")

    # Resize to model input size
    image = image.resize(
        (128, 128),
        Image.Resampling.BILINEAR
    )

    # Convert to numpy
    image_array = np.asarray(
        image, dtype=np.float32
    )

    # MobileNetV2 preprocessing
    image_array = image_array / 255.0

    # Add batch dimension
    image_array = np.expand_dims(
        image_array, axis=0
    )

    # Support NHWC and NCHW models
    if len(input_info.shape) == 4 and input_info.shape[1] == 3:
        image_array = np.transpose(
            image_array, (0, 3, 1, 2)
        )

    # Prediction
    predictions = session.run(
        [output_name],
        {input_name: image_array}
    )[0][0]

    # Top 3 predictions
    top_indices = np.argsort(predictions)[-3:][::-1]

    results = []

    for index in top_indices:
        results.append({
            "class": CLASS_NAMES[int(index)],
            "confidence": round(
                float(predictions[index]) * 100, 2
            )
        })

    best_result = results[0]

    return {
        "success": True,
        "prediction": best_result["class"],
        "confidence": best_result["confidence"],
        "top_results": results
    }
