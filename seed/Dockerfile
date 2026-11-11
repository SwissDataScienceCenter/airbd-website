FROM python:3.15-alpine

WORKDIR /app

RUN pip install "psycopg[binary]>=3.2"

COPY ./seed-datasets.py /app/seed-datasets.py

CMD ["python3", "/app/synthetic-data.py"]
