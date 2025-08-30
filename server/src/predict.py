import tensorflow as tf
import numpy as np
from src.config import IMG_SIZE, MODEL_PATH
from src.data_loader import load_data

def predict(image_path):
    train_ds, _, _ = load_data()
    class_names = train_ds.class_names

    model = tf.keras.models.load_model(MODEL_PATH)

    img = tf.keras.utils.load_img(image_path, target_size=IMG_SIZE)
    img_array = tf.keras.utils.img_to_array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    predictions = model.predict(img_array)
    predicted_idx = np.argmax(predictions, axis=1)[0]
    confidence = float(np.max(predictions))

    print(f"Prediction: {class_names[predicted_idx]} ({confidence*100:.2f}%)")

if __name__ == "__main__":
    predict("sample_leaf.jpg")
