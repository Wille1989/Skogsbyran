FROM node:24-bookworm-slim AS maps
WORKDIR /maps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

FROM php:8.4-apache

RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    fonts-liberation \
    git \
    unzip \
    libpq-dev \
    libzip-dev \
    libonig-dev \
    libjpeg62-turbo-dev \
    libpng-dev \
    libwebp-dev \
    && docker-php-ext-configure gd \
        --with-jpeg \
        --with-webp \
    && docker-php-ext-install \
        pdo_pgsql \
        mbstring \
        zip \
        bcmath \
        gd \
        exif \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

RUN printf "upload_max_filesize=20M\npost_max_size=128M\nmax_file_uploads=50\n" \
    > /usr/local/etc/php/conf.d/uploads.ini

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY --from=maps /usr/local/bin/node /usr/local/bin/node
COPY --from=maps /maps/node_modules /var/www/html/node_modules

WORKDIR /var/www/html

COPY . .

RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

RUN echo "ServerName skogsbyran.onrender.com" > /etc/apache2/conf-available/servername.conf \
    && a2enconf servername

# Apache ska serva Laravel från /public
RUN sed -ri \
    's!/var/www/html!/var/www/html/public!g' \
    /etc/apache2/sites-available/*.conf

# Render förväntar sig som standard port 10000
RUN sed -ri 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf \
    && sed -ri \
       's/<VirtualHost \*:80>/<VirtualHost *:10000>/' \
       /etc/apache2/sites-available/000-default.conf

EXPOSE 10000

CMD ["./docker-start.sh"]
