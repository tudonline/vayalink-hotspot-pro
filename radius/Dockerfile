FROM freeradius/freeradius-server:latest

USER root

# Copy custom configurations
COPY clients.conf /etc/raddb/clients.conf
COPY mods-available/sql /etc/raddb/mods-available/sql
COPY default_site /etc/raddb/sites-available/default

# Enable SQL module
RUN ln -sf /etc/raddb/mods-available/sql /etc/raddb/mods-enabled/sql

# Fix permissions
RUN chown 0:101 /etc/raddb/clients.conf /etc/raddb/mods-available/sql /etc/raddb/sites-available/default && \
    chmod 640 /etc/raddb/clients.conf /etc/raddb/mods-available/sql /etc/raddb/sites-available/default

# Some cleaner images need the symlink to be in sites-enabled too
RUN ln -sf /etc/raddb/sites-available/default /etc/raddb/sites-enabled/default
