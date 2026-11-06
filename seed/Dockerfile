FROM python:3.15-alpine

WORKDIR /app

RUN pip3 install "psycopg[binary]" Faker

COPY ./seed-datasets.py /app/seed-datasets.py

CMD ["python3", "/app/synthetic-data.py"]
