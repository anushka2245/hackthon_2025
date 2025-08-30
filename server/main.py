import sys
from src.train import train
from src.evaluate import evaluate
from src.predict import predict

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python main.py [train|eval|predict] [image_path(optional)]")
    elif sys.argv[1] == "train":
        train()
    elif sys.argv[1] == "eval":
        evaluate()
    elif sys.argv[1] == "predict":
        if len(sys.argv) < 3:
            print("Please provide image path: python main.py predict sample.jpg")
        else:
            predict(sys.argv[2])
