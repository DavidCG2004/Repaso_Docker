#!/bin/sh
mariadb -u root -p"$MARIADB_ROOT_PASSWORD" <<-EOSQL
  CHANGE MASTER TO
    MASTER_HOST='db-primary',
    MASTER_USER='repl',
    MASTER_PASSWORD='secret',
    MASTER_USE_GTID=slave_pos;
  START SLAVE;
EOSQL