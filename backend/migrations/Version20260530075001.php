<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260530075001 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE daily_entries (id UUID NOT NULL, date DATE NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_F2196231AA9E377A ON daily_entries (date)');
        $this->addSql('CREATE TABLE daily_entry_ingredients (daily_entry_id UUID NOT NULL, ingredient_id UUID NOT NULL, PRIMARY KEY (daily_entry_id, ingredient_id))');
        $this->addSql('CREATE INDEX IDX_8B05C54C399E96 ON daily_entry_ingredients (daily_entry_id)');
        $this->addSql('CREATE INDEX IDX_8B05C54C933FE08C ON daily_entry_ingredients (ingredient_id)');
        $this->addSql('CREATE TABLE ingredients (id UUID NOT NULL, name VARCHAR(100) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE TABLE IF NOT EXISTS users (id UUID NOT NULL, clerk_user_id VARCHAR(255) NOT NULL, email VARCHAR(180) NOT NULL, roles JSON NOT NULL, locale VARCHAR(2) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE UNIQUE INDEX IF NOT EXISTS UNIQ_1483A5E92A184CBC ON users (clerk_user_id)');
        $this->addSql('CREATE UNIQUE INDEX IF NOT EXISTS UNIQ_1483A5E9E7927C74 ON users (email)');
        $this->addSql('ALTER TABLE daily_entry_ingredients ADD CONSTRAINT FK_8B05C54C399E96 FOREIGN KEY (daily_entry_id) REFERENCES daily_entries (id) NOT DEFERRABLE');
        $this->addSql('ALTER TABLE daily_entry_ingredients ADD CONSTRAINT FK_8B05C54C933FE08C FOREIGN KEY (ingredient_id) REFERENCES ingredients (id) NOT DEFERRABLE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE daily_entry_ingredients DROP CONSTRAINT FK_8B05C54C399E96');
        $this->addSql('ALTER TABLE daily_entry_ingredients DROP CONSTRAINT FK_8B05C54C933FE08C');
        $this->addSql('DROP TABLE daily_entries');
        $this->addSql('DROP TABLE daily_entry_ingredients');
        $this->addSql('DROP TABLE ingredients');
        $this->addSql('DROP TABLE users');
    }
}
