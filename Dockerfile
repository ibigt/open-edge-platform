FROM nvcr.io/nvidia/pytorch:26.05-py3
COPY app/runtime /opt/geti
ENV STATIC_FILES_DIR=/application/html DATA_DIR=/application/data LOG_DIR=/application/logs PYTHONPATH=/application/backend:/application/library/src:/opt/geti PATH=/opt/geti/bin:$PATH PYTHONUNBUFFERED=1 ENVIRONMENT=prod HOME=/application/data
WORKDIR /application/backend
COPY app/application/VERSION /application/VERSION
COPY app/application/backend/app ./app
COPY app/library/src /application/library/src
COPY app/application/ui/dist /application/html
COPY --chmod=755 app/application/docker/entrypoint.sh /entrypoint.sh
USER 1000:1000
ENTRYPOINT ["/entrypoint.sh"]
CMD ["python","app/main.py"]
