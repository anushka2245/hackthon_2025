import tensorflow as tf
from src.data_loader import load_data
from src.model import create_model
from src.config import EPOCHS, MODEL_PATH

def train():
    train_ds, val_ds, _ = load_data()
    class_names = train_ds.class_names
    num_classes = len(class_names)

    # ✅ Data Augmentation
    data_augmentation = tf.keras.Sequential([
        tf.keras.layers.RandomFlip("horizontal"),
        tf.keras.layers.RandomRotation(0.1),
        tf.keras.layers.RandomZoom(0.1),
    ])

    # Prefetch for performance
    AUTOTUNE = tf.data.AUTOTUNE
    train_ds = train_ds.map(lambda x, y: (data_augmentation(x, training=True), y))
    train_ds = train_ds.cache().shuffle(1000).prefetch(buffer_size=AUTOTUNE)
    val_ds = val_ds.cache().prefetch(buffer_size=AUTOTUNE)

    # ✅ Create Model
    model = create_model(num_classes)

    # ✅ Early Stopping
    early_stopping = tf.keras.callbacks.EarlyStopping(
        monitor="val_loss", patience=3, restore_best_weights=True
    )

    print("✅ Training started...")
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS,
        callbacks=[early_stopping]
    )

    # Save model
    model.save(MODEL_PATH)
    print("✅ Model saved at:", MODEL_PATH)

if __name__ == "__main__":
    train()
