<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\IngredientRepository;
use App\State\IngredientCreateProcessor;
use App\State\IngredientDeleteProcessor;
use App\State\IngredientUpdateProcessor;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Patch;
use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Uid\Uuid;

#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')", paginationEnabled: false),
        new Get(security: "is_granted('ROLE_USER')"),
        new Post(
            security: "is_granted('ROLE_USER')",
            processor: IngredientCreateProcessor::class,
        ),
        new Patch(
            security: "is_granted('ROLE_USER')",
            processor: IngredientUpdateProcessor::class,
        ),
        new Delete(
            security: "is_granted('ROLE_USER')",
            processor: IngredientDeleteProcessor::class,
        ),
    ],
    normalizationContext: ['groups' => ['ingredient:read']],
    denormalizationContext: ['groups' => ['ingredient:write']],
    order: ['name' => 'ASC'],
)]
#[ORM\Entity(repositoryClass: IngredientRepository::class)]
#[ORM\Table(name: 'ingredients')]
#[ORM\HasLifecycleCallbacks]
class Ingredient
{
    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME, unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    #[Groups(['ingredient:read'])]
    private Uuid $id;

    #[ORM\Column(length: 100)]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    private string $name;

    #[ORM\Column]
    #[Groups(['ingredient:read'])]
    private DateTimeImmutable $createdAt;

    #[ORM\Column]
    #[Groups(['ingredient:read'])]
    private DateTimeImmutable $updatedAt;

    public function getId(): Uuid
    {
        return $this->id;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;

        return $this;
    }

    public function getCreatedAt(): DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): DateTimeImmutable
    {
        return $this->updatedAt;
    }

    #[ORM\PrePersist]
    public function onPrePersist(): void
    {
        $this->createdAt = new DateTimeImmutable();
        $this->updatedAt = new DateTimeImmutable();
    }

    #[ORM\PreUpdate]
    public function onPreUpdate(): void
    {
        $this->updatedAt = new DateTimeImmutable();
    }
}
