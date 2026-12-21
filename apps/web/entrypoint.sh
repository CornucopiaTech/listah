#!/bin/sh
set -e

APP_CONFIG_FILE=/usr/share/nginx/html/config.json
APP_TEMPLATE_FILE=/usr/share/nginx/html/config.template.json

NGINX_CONFIG_FILE="/etc/nginx/conf.d/default.conf"
NGINX_TEMPLATE_FILE="/etc/nginx/templates/default.conf.template"

# cp $TEMPLATE_FILE $CONFIG_FILE
# sed -i "s|__API_URL__|${API_URL}|g" $CONFIG_FILE
# sed -i "s|__AUTH_KEY__|${AUTH_KEY}|g" $CONFIG_FILE
# sed -i "s|__DEBUG__|${DEBUG}|g" $CONFIG_FILE
# sed -i "s|__DUMMY_USER__|${DUMMY_USER}|g" $CONFIG_FILE


envsubst \
 '$API_URL $AUTH_KEY $DEBUG $DUMMY_USER '  \
  < "${APP_TEMPLATE_FILE}" > "${APP_CONFIG_FILE}"
envsubst \
  '$WEB_PROXY_LOCATION  $WEB_PROXY_PASS_URL ' \
  < "${NGINX_TEMPLATE_FILE}" > "${NGINX_CONFIG_FILE}"


echo "$(cat $APP_CONFIG_FILE)"
echo "\n"
echo "\n"
echo "$(cat $NGINX_CONFIG_FILE)"
echo "\n"
echo "\n"
echo "API_URL:             ${API_URL}"
echo "AUTH_KEY:            ${AUTH_KEY}"
echo "DEBUG:               ${DEBUG}"
echo "DUMMY_USER:          ${DUMMY_USER}"



exec nginx -g "daemon off;"
