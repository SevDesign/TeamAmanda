FROM php:8.4-apache

# Ajusta porta do Apache para 8080 (padrão Cloud Run) e endurece headers
RUN sed -i 's/Listen 80/Listen 8080/' /etc/apache2/ports.conf \
    && sed -i 's/:80/:8080/' /etc/apache2/sites-available/000-default.conf \
    && echo "ServerName localhost" >> /etc/apache2/apache2.conf \
    && sed -i 's/Options Indexes FollowSymLinks/Options -Indexes +FollowSymLinks/' /etc/apache2/apache2.conf \
    && printf "ServerTokens Prod\nServerSignature Off\n" >> /etc/apache2/conf-available/security.conf \
    && a2enconf security

WORKDIR /var/www/html
COPY api/ ./api/

RUN chown -R www-data:www-data /var/www/html

EXPOSE 8080