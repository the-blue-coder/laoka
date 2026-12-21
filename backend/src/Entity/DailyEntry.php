<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\DailyEntryRepository;
use App\State\DailyEntryCreateProcessor;
use App\State\DailyEntryUpdateProcessor;
use ApiPlatform\Doctrine\Orm\Filter\DateFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use DateTimeImmutable;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Uid\Uuid;

#[ApiFilter(DateFilter::class, properties: ['date'])]
#[ApiResource(
	operations: [
		new GetCollection(
			uriTemplate: '/daily-entries',
			security: "is_granted('ROLE_USER')",
		),
		new Get(
			uriTemplate: '/daily-entries/{id}',
			security: "is_granted('ROLE_USER')",
		),
		new Post(
			uriTemplate: '/daily-entries',
			security: "is_granted('ROLE_USER')",
			processor: DailyEntryCreateProcessor::class,
		),
		new Put(
			uriTemplate: '/daily-entries/{id}',
			security: "is_granted('ROLE_USER')",
			processor: DailyEntryUpdateProcessor::class,
		),
		new Patch(
			uriTemplate: '/daily-entries/{id}',
			security: "is_granted('ROLE_USER')",
			processor: DailyEntryUpdateProcessor::class,
		),
	],
	normalizationContext: ['groups' => ['dailyEntry:read', 'ingredient:read']],
	denormalizationContext: ['groups' => ['dailyEntry:write']],
	order: ['date' => 'DESC'],
)]
#[ORM\Entity(repositoryClass: DailyEntryRepository::class)]
#[ORM\Table(name: 'daily_entries')]
#[ORM\HasLifecycleCallbacks]
class DailyEntry
{
	#[ORM\Id]
	#[ORM\Column(type: UuidType::NAME, unique: true)]
	#[ORM\GeneratedValue(strategy: 'CUSTOM')]
	#[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
	#[Groups(['dailyEntry:read'])]
	private Uuid $id;

	#[ORM\Column(type: 'date_immutable', unique: true)]
	#[Groups(['dailyEntry:read', 'dailyEntry:write'])]
	private DateTimeImmutable $date;

	#[ORM\ManyToMany(targetEntity: Ingredient::class)]
	#[ORM\JoinTable(name: 'daily_entry_ingredients')]
	#[ORM\JoinColumn(name: 'daily_entry_id', referencedColumnName: 'id')]
	#[ORM\InverseJoinColumn(name: 'ingredient_id', referencedColumnName: 'id')]
	#[Groups(['dailyEntry:read'])]
	private Collection $ingredients;

	#[ORM\Column]
	#[Groups(['dailyEntry:read'])]
	private DateTimeImmutable $createdAt;

	#[ORM\Column]
	#[Groups(['dailyEntry:read'])]
	private DateTimeImmutable $updatedAt;

	#[Groups(['dailyEntry:write'])]
	private array $ingredientIds = [];

	public function __construct()
	{
		$this->ingredients = new ArrayCollection();
	}

	public function getId(): Uuid
	{
		return $this->id;
	}

	public function getDate(): DateTimeImmutable
	{
		return $this->date;
	}

	public function setDate(DateTimeImmutable $date): static
	{
		$this->date = $date;

		return $this;
	}

	public function getIngredients(): Collection
	{
		return $this->ingredients;
	}

	public function addIngredient(Ingredient $ingredient): static
	{
		if (!$this->ingredients->contains($ingredient)) {
			$this->ingredients->add($ingredient);
		}

		return $this;
	}

	public function removeIngredient(Ingredient $ingredient): static
	{
		$this->ingredients->removeElement($ingredient);

		return $this;
	}

	public function clearIngredients(): static
	{
		$this->ingredients->clear();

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

	public function getIngredientIds(): array
	{
		return $this->ingredientIds;
	}

	public function setIngredientIds(array $ingredientIds): static
	{
		$this->ingredientIds = $ingredientIds;

		return $this;
	}

	#[ORM\PreUpdate]
	public function onPreUpdate(): void
	{
		$this->updatedAt = new DateTimeImmutable();
	}
}
