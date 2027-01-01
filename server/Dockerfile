FROM node:22-alpine

COPY vyx /usr/local/bin/vyx
RUN chmod +x /usr/local/bin/vyx

ENV VYX_BIN=/usr/local/bin/vyx
ENV HOST=0.0.0.0
ENV PORT=8787

WORKDIR /app
COPY index.mjs ./

EXPOSE 8787
CMD ["node", "index.mjs"]
