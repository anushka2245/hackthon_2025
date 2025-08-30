import tensorflow as tf
from src.data_loader import load_data
from src.config import MODEL_PATH

def evaluate():
    _, _, test_ds = load_data()
    model = tf.keras.models.load_model(MODEL_PATH)
    loss, acc = model.evaluate(test_ds)
    print(f"✅ Test Accuracy: {acc*100:.2f}%")

if __name__ == "__main__":
    evaluate()
