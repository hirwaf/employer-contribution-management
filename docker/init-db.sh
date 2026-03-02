#!/bin/bash
set -e

psql -v ON_ERROR_STOP=0 --username "$POSTGRES_USER" <<-EOSQL
    CREATE DATABASE ${POSTGRES_DB:-employer_contributions};
    CREATE DATABASE ${POSTGRES_DB:-employer_contributions}_test;
EOSQL
