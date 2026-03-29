FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .

# Upgrade pip and install torch CPU version first
RUN pip install --no-cache-dir --upgrade pip
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
CMD ["python", "app.py"]