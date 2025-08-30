import tensorflow as tf
from src.config import IMG_SIZE, BATCH_SIZE, DATA_DIR

def load_data():
    train_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR + "train",
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR + "val",
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE
    )
    test_ds = tf.keras.utils.image_dataset_from_directory(
        DATA_DIR + "test",
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE
    )

    # Normalize images (0–1)
    normalization_layer = tf.keras.layers.Rescaling(1./255)
    train_ds = train_ds.map(lambda x, y: (normalization_layer(x), y))
    val_ds = val_ds.map(lambda x, y: (normalization_layer(x), y))
    test_ds = test_ds.map(lambda x, y: (normalization_layer(x), y))

    return train_ds, val_ds, test_ds
