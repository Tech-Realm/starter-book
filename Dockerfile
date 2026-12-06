# Serves the static site on $PORT (default 8080). No build step: the generated pages are committed.
FROM python:3.12-alpine
WORKDIR /site
COPY . /site
ENV PORT=8080
EXPOSE 8080
CMD ["sh", "-c", "exec python -m http.server ${PORT} --bind 0.0.0.0"]
