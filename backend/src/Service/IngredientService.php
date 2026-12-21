<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Ingredient;
use App\Repository\DailyEntryRepository;
use App\Repository\IngredientRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\Uid\Uuid;

class IngredientService
{
	public function __construct(
		private IngredientRepository $ingredientRepository,
		private DailyEntryRepository $dailyEntryRepository,
		private EntityManagerInterface $em,
	) {}

	public function create(string $name): Ingredient
	{
		$this->assertNameUnique($name);

		$ingredient = new Ingredient();
		$ingredient->setName($name);

		$this->em->persist($ingredient);
		$this->em->flush();

		return $ingredient;
	}

	public function update(Ingredient $ingredient, string $name): Ingredient
	{
		$this->assertNameUnique($name, $ingredient->getId());

		$ingredient->setName($name);

		$this->em->flush();

		return $ingredient;
	}

	public function delete(Ingredient $ingredient): void
	{
		$inUseCount = $this->dailyEntryRepository->countByIngredient($ingredient->getId());

		if ($inUseCount > 0) {
			throw new ConflictHttpException('This ingredient is used in one or more daily entries and cannot be deleted.');
		}

		$this->em->remove($ingredient);
		$this->em->flush();
	}

	private function assertNameUnique(string $name, ?Uuid $excludeId = null): void
	{
		$existing = $this->ingredientRepository->findByNameCaseInsensitive($name, $excludeId);

		if ($existing !== null) {
			throw new ConflictHttpException('An ingredient with this name already exists.');
		}
	}
}
