
from pathlib import Path
import tensorflow as tf
import tf2onnx

# Paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "archive_best_model_v2.h5"
ONNX_PATH = BASE_DIR / "model" / "plant_disease.onnx"

# Model input
INPUT_SHAPE = (None, 128, 128, 3)
OPSET = 13


def main():
    print("Loading Keras model...")

    model = tf.keras.models.load_model(
        MODEL_PATH,
        compile=False
    )

    print("Model loaded successfully.")
    print("Input shape:", model.input_shape)
    print("Output shape:", model.output_shape)

    # Define a TensorFlow function for ONNX conversion
    @tf.function(
        input_signature=[
            tf.TensorSpec(
                shape=INPUT_SHAPE,
                dtype=tf.float32,
                name="input"
            )
        ]
    )
    def model_function(images):
        return model(images, training=False)

    print("Converting model to ONNX...")

    tf2onnx.convert.from_function(
        model_function,
        input_signature=[
            tf.TensorSpec(
                shape=INPUT_SHAPE,
                dtype=tf.float32,
                name="input"
            )
        ],
        opset=OPSET,
        output_path=str(ONNX_PATH)
    )

    print("Conversion completed!")
    print("ONNX model saved at:", ONNX_PATH)


if __name__ == "__main__":
    main()
